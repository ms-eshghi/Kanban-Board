//For managing the header of the application
import { useState, useEffect } from "react";
import "../../public/css/board.css";
import type { BoardData } from "./Api&Interfaces";
import { API_URL } from "./Api&Interfaces";

const Header = () => {
  // State to hold the board data
  const [board, setBoard] = useState<BoardData | null>(null);
  // Get token and admin status from localStorage
  // This is used to check if the user is logged in and if they are an admin
  const token = localStorage.getItem("token") || "";
  const isAdmin = localStorage.getItem("isAdmin") === "true";

  //Function to fetch the board data
  useEffect(() => {
    if (!token || isAdmin) return;
    fetch(`${API_URL}/board`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        console.log("Response status:", res.status);

        // Clone response to read raw text for debugging
        const resClone = res.clone();
        const text = await resClone.text();
        console.log("Raw response body:", text);

        //Check if response body is empty and throw error if so
        if (!res.ok) {
          if (res.status === 401) {
            localStorage.removeItem("token");
            window.location.href = "/login";
          }
          throw new Error("Failed to fetch board");
        }
        if (!text) {
          throw new Error("Response body is empty");
        }
        const data = JSON.parse(text);
        console.log("Board data:", data);
        return data;
      })
      .then((data) => {
        // Set the board data in state
        console.log("Board data:", data);
        setBoard(data);
      })
      // Catch any errors that occur during the fetch
      .catch((err) => {
        console.error(err);
      });
  }, [token]);

  //Logout function to clear token and redirect to login
  // This function is called when the user clicks the logout button
  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
    localStorage.removeItem("isAdmin");
  };
// Render the header with the board title and logout button
  return (
    <div>
      {/* Navbar contain title and logout button */}
      <nav className="navbar">
        <h1>Your Board</h1>
        <button onClick={logout} className="logout-button">
          Logout
        </button>
      </nav>
    </div>
  );
};

export default Header;
