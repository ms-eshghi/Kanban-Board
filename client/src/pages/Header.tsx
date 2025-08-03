//For managing the header of the application
import { useState, useEffect } from "react";
import "../../public/css/board.css";
import type { BoardData } from "./Api&Interfaces";
import { API_URL } from "./Api&Interfaces";
import { useTranslation } from "react-i18next";//for changing language
const Header = () => {

//Changing language
    const { t, i18n } =  useTranslation();
    const handleChangeLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
  };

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
  <header className="d-flex align-items-center justify-content-between px-3 py-4 border-bottom position-relative mt-1 ms-2 me-2 navbar">
       {/* Header Title  */}
    <h1
      className="fw-bold text-left flex-grow-1 my-2 my-md-0"
      style={{ fontWeight: 600, fontSize: "2rem" }}
    >
      {t("Your Board")}
    </h1>
   
    {/*  Logout button */}
    <button
      onClick={logout}
      className="btn btn-danger fw-semibold"
      type="button"
    >
      {t("Logout")}
    </button>
     {/*  language buttons side by side */}
    <div className="small">
      <button
        onClick={() => handleChangeLanguage("en")}
        className="btn btn-link p-1 text-lowercase"
        type="button"
      >
        en
      </button>
      <button
        onClick={() => handleChangeLanguage("fi")}
        className="btn btn-link p-1 text-lowercase"
        type="button"
      >
        fi
      </button>
    </div>
  </header>
);

};

export default Header;
