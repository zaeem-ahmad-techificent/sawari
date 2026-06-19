const prisma = require('../prismaClient');
const socketEvents = require('../../../contracts/socketEvents');
const rideStates = require('../../../contracts/rideStates');
const { PASSENGER, DRIVER } = require('../../../contracts/roles');

module.exports = (io, socket) => {
  const user = socket.user; // populated by auth middleware

  // 1. DRIVER GOES ONLINE
  socket.on(socketEvents.DRIVER_ONLINE, async (data) => {
    if (user.role !== DRIVER) return;

    try {
      await prisma.driver.update({
        where: { id: user.id },
        data: { isOnline: true },
      });
      socket.join('drivers'); // join global drivers room
      console.log(`Driver ${user.id} went online and joined 'drivers' room`);
    } catch (err) {
      console.error('Error going online:', err);
    }
  });

  // 2. DRIVER GOES OFFLINE
  socket.on(socketEvents.DRIVER_OFFLINE, async () => {
    if (user.role !== DRIVER) return;

    try {
      await prisma.driver.update({
        where: { id: user.id },
        data: { isOnline: false },
      });
      socket.leave('drivers');
      console.log(`Driver ${user.id} went offline`);
    } catch (err) {
      console.error('Error going offline:', err);
    }
  });

  // 3. PASSENGER REQUESTS A RIDE
  socket.on(socketEvents.RIDE_REQUEST, async (data) => {
    if (user.role !== PASSENGER) {
      return socket.emit('error', { message: 'Only passengers can request rides' });
    }

    const { sourceZoneId, destinationZoneId } = data;
    if (!sourceZoneId || !destinationZoneId) {
      return socket.emit('error', { message: 'Missing zone info' });
    }

    try {
      // Look up fare
      const fare = await prisma.fare.findUnique({
        where: {
          sourceZoneId_destinationZoneId: {
            sourceZoneId: parseInt(sourceZoneId),
            destinationZoneId: parseInt(destinationZoneId),
          },
        },
        include: {
          sourceZone: true,
          destinationZone: true,
        }
      });

      if (!fare) {
        return socket.emit('error', { message: 'No fare configured for this route' });
      }

      // Create RideRequest
      const rideRequest = await prisma.rideRequest.create({
        data: {
          passengerId: user.id,
          sourceZoneId: parseInt(sourceZoneId),
          destinationZoneId: parseInt(destinationZoneId),
          fareId: fare.id,
          status: rideStates.PENDING,
        },
        include: {
          passenger: { select: { id: true, phone: true, name: true } },
          sourceZone: true,
          destinationZone: true,
          fare: true,
        }
      });

      // Passenger joins a specific room to receive updates about their ride
      socket.join(`ride_passenger_${user.id}`);

      // Broadcast RIDE_OFFER to all drivers
      console.log(`Passenger ${user.id} requested a ride. Broadcasting to drivers...`);
      io.to('drivers').emit(socketEvents.RIDE_OFFER, rideRequest);

    } catch (err) {
      console.error('Error requesting ride:', err);
      socket.emit('error', { message: 'Failed to request ride' });
    }
  });

  // 4. DRIVER ACCEPTS A RIDE
  socket.on(socketEvents.RIDE_ACCEPTED, async (data) => {
    if (user.role !== DRIVER) {
      return socket.emit('error', { message: 'Only drivers can accept rides' });
    }

    const { rideRequestId } = data;
    if (!rideRequestId) {
      return socket.emit('error', { message: 'Missing rideRequestId' });
    }

    try {
      // We need to use a transaction to ensure multiple drivers don't accept the same request
      const result = await prisma.$transaction(async (prisma) => {
        const rideReq = await prisma.rideRequest.findUnique({
          where: { id: parseInt(rideRequestId) },
        });

        if (!rideReq || rideReq.status !== rideStates.PENDING) {
          throw new Error('Ride request is no longer available');
        }

        // Update Request
        await prisma.rideRequest.update({
          where: { id: rideReq.id },
          data: { status: rideStates.ACCEPTED },
        });

        // Create the actual Ride
        const newRide = await prisma.ride.create({
          data: {
            passengerId: rideReq.passengerId,
            driverId: user.id,
            sourceZoneId: rideReq.sourceZoneId,
            destinationZoneId: rideReq.destinationZoneId,
            fareId: rideReq.fareId,
            status: rideStates.ACCEPTED,
            requestId: rideReq.id,
          },
          include: {
            driver: { select: { id: true, phone: true, name: true, vehicleType: true, plateNumber: true } },
            passenger: { select: { id: true, phone: true, name: true } },
            sourceZone: true,
            destinationZone: true,
            fare: true,
          }
        });

        return newRide;
      });

      // Join a shared ride room for this specific ride
      socket.join(`ride_${result.id}`);

      // Notify the passenger
      io.to(`ride_passenger_${result.passengerId}`).emit(socketEvents.RIDE_STATUS, {
        status: rideStates.ACCEPTED,
        ride: result,
      });

      // Also tell the driver that their acceptance was successful
      socket.emit(socketEvents.RIDE_STATUS, {
        status: rideStates.ACCEPTED,
        ride: result,
      });

      console.log(`Driver ${user.id} accepted ride request ${rideRequestId}`);

    } catch (err) {
      console.error('Error accepting ride:', err.message);
      socket.emit('error', { message: err.message || 'Failed to accept ride' });
    }
  });

  // 5. DRIVER SENDS LOCATION UPDATE
  socket.on(socketEvents.LOCATION_UPDATE, async (data) => {
    if (user.role !== DRIVER) return;

    const { latitude, longitude, rideId } = data;
    if (!latitude || !longitude) return;

    try {
      // Upsert-like behavior: Delete old location, create new one to avoid history bloat
      await prisma.$transaction([
        prisma.liveLocation.deleteMany({
          where: { driverId: user.id },
        }),
        prisma.liveLocation.create({
          data: {
            driverId: user.id,
            rideId: rideId ? parseInt(rideId) : null,
            latitude: parseFloat(latitude),
            longitude: parseFloat(longitude),
          },
        }),
      ]);

      // If driver is currently in a ride, notify the passenger directly
      if (rideId) {
        const ride = await prisma.ride.findUnique({
          where: { id: parseInt(rideId) },
          select: { passengerId: true },
        });

        if (ride) {
          io.to(`ride_passenger_${ride.passengerId}`).emit(socketEvents.LOCATION_UPDATE, {
            driverId: user.id,
            latitude: parseFloat(latitude),
            longitude: parseFloat(longitude),
            timestamp: new Date().toISOString()
          });
        }
      }
    } catch (err) {
      console.error('Error updating live location:', err);
    }
  });

  // Handle disconnect to mark driver offline
  socket.on('disconnect', async () => {
    if (user.role === DRIVER) {
      try {
        await prisma.driver.update({
          where: { id: user.id },
          data: { isOnline: false },
        });
      } catch (err) {
        // Ignored
      }
    }
  });
};
