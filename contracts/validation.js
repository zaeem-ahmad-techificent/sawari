module.exports = {
  auth: {
    register: ['phone', 'password', 'role'],
    login: ['phone', 'password'],
  },
  rideRequest: ['passengerId', 'sourceZoneId', 'destinationZoneId', 'fareId'],
  locationUpdate: ['rideId', 'driverId', 'latitude', 'longitude', 'timestamp'],
};
