const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

// Initialize Socket.io with open CORS so Vercel can connect
const io = new Server(server, {
  cors: {
    origin: "*", // Allows connections from any Vercel frontend
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

// Store employees in memory (or connect your database)
let employees = [];

// Socket.io connection handler
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Basic health check route
app.get('/', (req, res) => {
  res.send('API is running successfully!');
});

// Get all employees
app.get('/employees', (req, res) => {
  res.json(employees);
});

// Add employee
app.post('/employees', (req, res) => {
  const newEmployee = { id: Date.now().toString(), ...req.body };
  employees.push(newEmployee);
  
  // Broadcast real-time update to all connected Vercel clients
  io.emit('employeeAdded', newEmployee);
  
  res.status(201).json(newEmployee);
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
