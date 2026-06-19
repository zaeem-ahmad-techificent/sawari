const express = require('express');
const http = require('http');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');
const authRouter = require('./routes/auth');
const zoneRouter = require('./routes/zone');
const fareRouter = require('./routes/fare');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRouter);
app.use('/api/zones', zoneRouter);
app.use('/api/fares', fareRouter);

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

require('./socket')(io);

const port = process.env.PORT || 4000;
server.listen(port, () => {
  console.log(`Sawari backend listening on http://127.0.0.1:${port}`);
});
