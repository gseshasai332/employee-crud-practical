require("dotenv").config();
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const allowedOrigin = process.env.FRONTEND_URL || "http://localhost:3000";

app.use(cors({ origin: allowedOrigin }));
app.use(express.json());

const io = new Server(server, {
  cors: { origin: allowedOrigin, methods: ["GET", "POST", "PUT", "DELETE"] },
});

let employees = [
  { id: 1, name: "Sesha Sai", role: "Full Stack Developer" },
];
let nextId = 2;

app.get("/", (req, res) => res.send("API is running"));

app.get("/employees", (req, res) => res.json(employees));

app.post("/employees", (req, res) => {
  const { name, role } = req.body;
  if (!name || !role) return res.status(400).json({ message: "Name and role required" });
  const newEmp = { id: nextId++, name, role };
  employees.push(newEmp);
  io.emit("employeesUpdated", employees);
  res.status(201).json(newEmp);
});

app.put("/employees/:id", (req, res) => {
  const id = Number(req.params.id);
  const { name, role } = req.body;
  const emp = employees.find((e) => e.id === id);
  if (!emp) return res.status(404).json({ message: "Employee not found" });
  emp.name = name || emp.name;
  emp.role = role || emp.role;
  io.emit("employeesUpdated", employees);
  res.json(emp);
});

app.delete("/employees/:id", (req, res) => {
  const id = Number(req.params.id);
  employees = employees.filter((e) => e.id !== id);
  io.emit("employeesUpdated", employees);
  res.json({ message: "Deleted" });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));