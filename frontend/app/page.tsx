"use client";

import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";

type Employee = {
  id: number;
  name: string;
  role: string;
};

// Use the unique Render backend URL dedicated strictly to THIS second project
const API = "https://YOUR-SECOND-PROJECT-BACKEND-URL.onrender.com";

export default function Home() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");
  const [socketStatus, setSocketStatus] = useState("Connecting...");

  const loadEmployees = useCallback(async () => {
    try {
      const response = await fetch(`${API}/employees`);
      if (!response.ok) throw new Error("Failed to load");
      const data = await response.json();
      setEmployees(data);
      setMessage("");
    } catch (err) {
      setMessage("Cannot connect to the backend.");
    }
  }, []);

  useEffect(() => {
    loadEmployees();

    const socket = io(API, {
      transports: ["websocket", "polling"]
    });

    socket.on("connect", () => {
      setSocketStatus("Real-time updates enabled");
    });

    socket.on("connect_error", () => {
      setSocketStatus("Real-time connection failed.");
    });

    socket.on("employeeAdded", (newEmp) => {
      setEmployees((prev) => [...prev, newEmp]);
    });

    return () => {
      socket.disconnect();
    };
  }, [loadEmployees]);

  const addEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !role) return;

    try {
      const res = await fetch(`${API}/employees`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, role }),
      });
      if (res.ok) {
        setName("");
        setRole("");
      }
    } catch (err) {
      console.error("Error adding employee:", err);
    }
  };

  return (
    <main style={{ padding: "40px", maxWidth: "600px", margin: "0 auto", fontFamily: "sans-serif" }}>
      <h1>Employee Management System (Project 2)</h1>
      <p style={{ color: "#666" }}>Next.js + Node.js + Socket.IO</p>
      <p style={{ color: socketStatus.includes("enabled") ? "green" : "red", fontSize: "14px" }}>
        • {socketStatus}
      </p>

      {message && <p style={{ color: "red" }}>{message}</p>}

      <form onSubmit={addEmployee} style={{ display: "flex", flexDirection: "column", gap: "10px", margin: "20px 0" }}>
        <input
          type="text"
          placeholder="Employee name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ padding: "10px", fontSize: "16px" }}
        />
        <input
          type="text"
          placeholder="Employee role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          style={{ padding: "10px", fontSize: "16px" }}
        />
        <button type="submit" style={{ padding: "10px", background: "#333", color: "#fff", border: "none", cursor: "pointer" }}>
          Add Employee
        </button>
      </form>

      <h2>Employees ({employees.length})</h2>
      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "10px" }}>
        <thead>
          <tr style={{ background: "#f4f4f4", textAlign: "left" }}>
            <th style={{ padding: "8px", border: "1px solid #ddd" }}>ID</th>
            <th style={{ padding: "8px", border: "1px solid #ddd" }}>Name</th>
            <th style={{ padding: "8px", border: "1px solid #ddd" }}>Role</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((emp) => (
            <tr key={emp.id}>
              <td style={{ padding: "8px", border: "1px solid #ddd" }}>{emp.id}</td>
              <td style={{ padding: "8px", border: "1px solid #ddd" }}>{emp.name}</td>
              <td style={{ padding: "8px", border: "1px solid #ddd" }}>{emp.role}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
