//Regiter page for users to create an account
import  { useState} from "react";
import type {FormEvent, ChangeEvent} from "react";
import { Link,useNavigate } from "react-router-dom";
import { API_URL } from "./Api&Interfaces";

function Register() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState(false);
   const [error, setError] = useState<string>("");
   
   const navigate = useNavigate();// Navigate to different routes
 
  // Function to handle registration
  // Sends a POST request to the backend with email and password
  // If successful, redirects to login page

  const register = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();// Prevent default form submission
    setLoading(true);// Set loading state to true
    try {
      const res = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),// Convert email and password to JSON string
      });
      const data = await res.json();
      if (data.message) {
        alert("Registered! Redirecting to login...");
        navigate("/login"); // Redirect to login page
      } else {
       setError(data.message || "Registration failed or user already exists.");
      }
    } catch (error) {
     setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);//eventually set loading state to false
    }
  };
  // Render the registration form
  // Contains input fields for email and password, and a submit button
  // Also includes a link to the login page for users who already have an account
  return (
     <div className="container">
      <form onSubmit={register} className="form">
        <h2 className="title">Register</h2>
        {/* Email input field */}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
          className="input"
          required
        />
        {/* Password input field */}
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
          className="input"
          required
        />
        {/* Submit button */}
        <button type="submit" className="button" disabled={loading}>
          {loading ? "Registering..." : "Register"}
        </button>
        {/* Show error message below the button */}
      {error && <p style={{ color: "red", marginTop: "0.5rem" }}>{error}</p>}
        {/* Link to login page */}
        <p className="link-text">
          Already have an account? <Link to="/login" className="link">Login here</Link>
        </p>
      </form>
    </div>
  );
}

export default Register;

