import  { useEffect, useState } from "react";
import {   Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Board from "./pages/Board";
import  AdminPage  from "./pages/AdminPage";
import "./App.css"; 
import "./i18n"


function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");

  useEffect(() => {
    const handleStorageChange = () => {
      setToken(localStorage.getItem("token") || "");
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  return (
  
      <Routes>
        <Route path="/" element={token ? <Navigate to="/board" replace /> : <Navigate to="/login" replace />} />
          <Route path="/register" element={token ? <Navigate to="/board" replace /> : <Register />} />
          <Route path="/login" element={token ? <Navigate to="/board" replace /> : <Login />} />

        <Route  path="/admin"  element={localStorage.getItem("isAdmin") === "true" ? (<AdminPage /> ) : (<Navigate to="/board" /> ) }/>
        <Route path="/board" element={token ? <Board /> : <Navigate to="/login" replace />} />
      </Routes>
    
  );
}

export default App;
