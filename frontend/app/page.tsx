"use client";

import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";

type Employee = {
  id: number;
  name: string;
  role: string;
};

const API = "https://employee-crud-practical.onrender.com";

export default function Home() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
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

    socket.on("employeeUpdated", (updatedEmp) => {
      setEmployees((prev) =>
        prev.map((emp) => (emp.id === updatedEmp.id ? updatedEmp : emp))
      );
    });

    socket.on("employeeDeleted", (deletedId) => {
      setEmployees((prev) => prev.filter((emp) => String(emp.id) !== String(deletedId)));
    });

    return () => {
      socket.disconnect();
    };
  }, [loadEmployees]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !role) return;

    try {
      if (editId !== null) {
        // Update existing employee
        const res = await fetch(`${API}/employees/${editId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, role }),
        });
        if (res.ok) {
          setName("");
          setRole("");
          setEditId(null);
        }
      } else {
        // Add new employee
        const res = await fetch(`${API}/employees`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, role }),
        });
        if (res.ok) {
          setName("");
          setRole("");
        }
      }
    } catch (err) {
      console.error("Error saving employee:", err);
    }
  };

  const handleEditClick = (emp: Employee) => {
    setEditId(emp.id);
    setName(emp.name);
    setRole(emp.role);
  };

  const handleDelete = async (id: number) => {
    try {
      await fetch(`${API}/employees/${id}`, {
        method: "DELETE",
      });
    } catch (err) {
      console.error("Error deleting employee:", err);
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

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px", margin: "20px 0" }}>
        <h3>{editId !== null ? "Edit Employee" : "Add Employee"}</h3>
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
        <div style={{ display: "flex", gap: "10px" }}>
          <button type="submit" style={{ flex: 1, padding: "10px", background: "#333", color: "#fff", border: "none", cursor: "pointer" }}>
            {editId !== null ? "Update Employee" : "Add Employee"}
          </button>
          {editId !== null && (
            <button
              type="button"
              onClick={() => { setEditId(null); setName(""); setRole(""); }}
              style={{ padding: "10px", background: "#ccc", color: "#000", border: "none", cursor: "pointer" }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <h2>Employees ({employees.length})</h2>
      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "10px" }}>
        <thead>
          <tr style={{ background: "#f4f4f4", textAlign: "left" }}>
            <th style={{ padding: "8px", border: "1px solid #ddd" }}>ID</th>
            <th style={{ padding: "8px", border: "1px solid #ddd" }}>Name</th>
            <th style={{ padding: "8px", border: "1px solid #ddd" }}>Role</th>
            <th style={{ padding: "8px", border: "1px solid #ddd" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((emp) => (
            <tr key={emp.id}>
              <td style={{ padding: "8px", border: "1px solid #ddd" }}>{emp.id}</td>
              <td style={{ padding: "8px", border: "1px solid #ddd" }}>{emp.name}</td>
              <td style={{ padding: "8px", border: "1px solid #ddd" }}>{emp.role}</td>
              <td style={{ padding: "8px", border: "1px solid #ddd", display: "flex", gap: "5px" }}>
                <button
                  onClick={() => handleEditClick(emp)}
                  style={{ padding: "4px 8px", background: "#0070f3", color: "#fff", border: "none", cursor: "pointer", borderRadius: "4px" }}
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(emp.id)}
                  style={{ padding: "4px 8px", background: "#e00", color: "#fff", border: "none", cursor: "pointer", borderRadius: "4px" }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
