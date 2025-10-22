import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Register.css";

const Register = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:3000/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("✅ Registered successfully!");
        setUsername("");
        setEmail("");
        setPassword("");
        // Redirect after a short delay (optional)
        setTimeout(() => navigate("/"), 2000);
      } else {
        setMessage(`❌ ${data.error || "Registration failed"}`);
      }
    } catch {
      setMessage("❌ Error connecting to server");
    }
  };

  return (
    <div className="register-container">
      <form className="register-form" onSubmit={handleSubmit}>
        <h2>Register</h2>

        <label>Username:</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <label>Email:</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password:</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">Register</button>
        {message && <p className="message">{message}</p>}

        {/* 👇 این دکمه برای برگشت به صفحه اصلی */}
        <button type="button" onClick={() => navigate("/")}>
          Home
        </button>
      </form>
    </div>
  );
};

export default Register;
