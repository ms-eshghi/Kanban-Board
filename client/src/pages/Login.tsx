//login page for users and admin to log in
import { useState } from "react";
import type { FormEvent } from "react";//// Type for form submission events in React
import { useNavigate,Link } from "react-router-dom";//router-dom for navigation
import "../../public/css/login&register.css";//csss
import { API_URL } from "./Api&Interfaces";// API URL for backend requests

// to the appropriate page based on their role (admin or user)
function Login() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  //sends a POST request with email and password
  const login = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (res.ok && data.token) {
        // store token
        localStorage.setItem("token", data.token);
        const meRes = await fetch(`${API_URL}/me`, {
          headers: { Authorization: `Bearer ${data.token}` },
        });

        
        if (meRes.ok) {
          const user = await meRes.json();
          localStorage.setItem("isAdmin", user.isAdmin ? "true" : "false");
             // redirect based on role
          if (user.isAdmin) {
            console.log(
              "Admin user detected. Redirecting to admin dashboard..."
            );
            navigate("/admin");
          }
        } else {
          console.log("Standard user. Redirecting to board...");
          navigate("/board");
        }
//reload to re-render the app 
        window.location.reload();
      } else {
        setError(
          data.message || "Login failed. Email or Password is incorrect."
        );
      }
    } catch (err) {
      setError("An error occurred while logging in. Please try again.");
    } finally {
      setLoading(false);
    }
  };
//ux of the login form
  return (
    <div className="container">
      <h2 className="title">Login</h2>
      <form onSubmit={login} className="form">
        {/* Email input field */}
        <input
          className="input"
          placeholder="Email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        {/* Password input field */}
        <input
          className="input"
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {/*  Submit button, Error message if login fails */}
        <button className="button" disabled={loading} type="submit">
          {loading ? "Logging in..." : "Login"}
        </button>
        {/* Show error message below the button */}
      {error && <p style={{ color: "red", marginTop: "0.5rem" }}>{error}</p>}

        {/* Link to Register page */}
                <p className="link-text">
                 To make a new account   <Link to="/register" className="link">Register here</Link>
                </p>
      </form>
    </div>
  );
}

export default Login;
