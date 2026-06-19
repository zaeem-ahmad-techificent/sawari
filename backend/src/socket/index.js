const socketAuthMiddleware = require('./auth');
const rideHandler = require('./rideHandler');

module.exports = (io) => {
  // 1. Attach authentication middleware
  io.use(socketAuthMiddleware);

  // 2. Handle connections
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id} (User: ${socket.user.phone}, Role: ${socket.user.role})`);

    // Attach ride specific events
    rideHandler(io, socket);

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};
