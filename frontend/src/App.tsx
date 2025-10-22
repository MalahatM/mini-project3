import { useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import "./App.css";
import Register from "./pages/Register";
import Login from "./pages/login";

type user = {
  id: string;
  username: string;
  email: string;
  password: string;
};


function Home() {
  const [users, setUsers] = useState<user[]>([]);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  // 🟢 گرفتن همه‌ی کاربرها
  const handleGetUsers = async () => {
    try {
      const response = await fetch("http://localhost:3000/users");
      const data = await response.json();

      if (response.ok) {
        setUsers(data);
        setMessage("");
      } else {
        setMessage(`❌ ${data.error || "Failed to fetch users"}`);
      }
    } catch {
      setMessage("❌ Error connecting to server");
    }
  };

  // 🔴 حذف کاربر
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      const response = await fetch(`http://localhost:3000/users/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (response.ok) {
        // حذف از state بعد از موفقیت
        setUsers((prev) => prev.filter((user) => user.id !== id));
      } else {
        alert(`❌ ${data.error || "Failed to delete user"}`);
      }
    } catch {
      alert("❌ Error connecting to server");
    }
  };

  return (
    <div className="container">
      <h1>Welcome to our website</h1>

      <div className="buttons">
        <button onClick={() => navigate("/register")}>Register</button>
        <button onClick={() => navigate("/login")}>Login</button>
        <button onClick={handleGetUsers}>Get All Users</button>
      </div>

      {message && <p className="message">{message}</p>}

      {/* لیست کاربران */}
      {users.length > 0 && (
        <div className="user-list">
          <h2>All Users</h2>
          <ul>
            {users.map((user) => (
              <li key={user.id}>
                <span>
                  <strong>{user.username}</strong> — {user.email} —{" "}
                  {user.password}
                </span>
                <button
                  onClick={() => handleDelete(user.id)}
                  className="delete-btn"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
    </Routes>
  );
}

export default App;
