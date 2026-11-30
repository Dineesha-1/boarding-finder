const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
require('dotenv').config();

const Message = require('./models/Message');
const { canAccess } = require('./controllers/chatController');

const app = express();

app.use(cors());
app.use(express.json());

// Let the browser open uploaded photos, e.g. /uploads/123.jpg
app.use('/uploads', express.static('uploads'));

app.get('/', (req, res) => res.send('API is running'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/boardings', require('./routes/boardingRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/favourites', require('./routes/favouriteRoutes'));
app.use('/api/inquiries', require('./routes/inquiryRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));

// Socket.io needs a plain http server wrapped around the express app
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// Check the login token when a socket connects
io.use((socket, next) => {
  try {
    socket.user = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    next(new Error('Not logged in'));
  }
});

io.on('connection', (socket) => {
  // Join the room of one conversation (boarding + student)
  socket.on('join', async ({ boardingId, studentId }) => {
    const boarding = await canAccess(socket.user, boardingId, studentId);
    if (boarding) socket.join(`${boardingId}-${studentId}`);
  });

  // Save a message and send it to everyone in the room
  socket.on('send', async ({ boardingId, studentId, text }) => {
    if (!text || !text.trim()) return;
    const boarding = await canAccess(socket.user, boardingId, studentId);
    if (!boarding) return;
    const message = await Message.create({
      boarding: boardingId,
      student: studentId,
      sender: socket.user.id,
      text: text.trim(),
    });
    io.to(`${boardingId}-${studentId}`).emit('message', message);
  });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    // Note: server.listen (not app.listen) so Socket.io works
    server.listen(process.env.PORT, () =>
      console.log(`Server running on port ${process.env.PORT}`)
    );
  })
  .catch((err) => console.log(err));