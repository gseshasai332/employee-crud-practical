const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

let employees = [
  { id: 1, name: "Alice Smith", role: "Software Engineer" },
  { id: 2, name: "Bob Jones", role: "Product Manager" }
];

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

app.get('/', (req, res) => {
  res.send('API is running successfully!');
});

app.get('/employees', (req, res) => {
  res.json(employees);
});

app.post('/employees', (req, res) => {
  const nextId = employees.length > 0 ? Math.max(...employees.map(e => Number(e.id) || 0)) + 1 : 1;
  const newEmployee = { id: nextId, ...req.body };
  employees.push(newEmployee);
  io.emit('employeeAdded', newEmployee);
  res.status(201).json(newEmployee);
});

// PUT: Update an employee
app.put('/employees/:id', (req, res) => {
  const { id } = req.params;
  const { name, role } = req.body;
  const employee = employees.find(e => String(e.id) === String(id));
  
  if (!employee) return res.status(404).json({ error: "Employee not found" });

  if (name !== undefined) employee.name = name;
  if (role !== undefined) employee.role = role;

  io.emit('employeeUpdated', employee);
  res.json(employee);
});

// DELETE: Remove an employee
app.delete('/employees/:id', (req, res) => {
  const { id } = req.params;
  const index = employees.findIndex(e => String(e.id) === String(id));
  
  if (index === -1) return res.status(404).json({ error: "Employee not found" });

  employees.splice(index, 1);
  io.emit('employeeDeleted', id);
  res.json({ success: true, id });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
