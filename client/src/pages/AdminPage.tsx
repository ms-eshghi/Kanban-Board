//Admin page for managing users and boards
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import { API_URL } from "./Api&Interfaces";
import "../../public/css/board.css"
import {FaTimes,FaCheck,FaEdit   } from "react-icons/fa";
import { useTranslation } from "react-i18next";//for changing language

//Changing language
  
 
const AdminPage = () => {  
  //state to Traanslation
  const { t, i18n } =  useTranslation();
  // State to hold users and boards data
  const [users, setUsers] = useState<any[]>([]);
  const [boards, setBoards] = useState<any[]>([]);
  // State to hold error messages if fetching fails
  const [error, setError] = useState("");
  //Get token from localStorage to authenticate API requests
  const token = localStorage.getItem("token");
  // Use navigate hook to redirect
  const navigate = useNavigate();
  //State to selected tab
const [activeTab, setActiveTab] = useState<"users" | "boards">("users");

const isMobile = window.innerWidth < 576;
  //useEffect to fetch users and boards data when the component mounts
  useEffect(() => {
    // Check if token exists and if user is admin
    // If not, redirect to login page
    if (!token || localStorage.getItem("isAdmin") !== "true") {
      navigate("/login");
      return;
    }
    // Function to fetch users and boards data from the API
    const fetchAdminData = async () => {
      try {
        //Fetch user List with authentication header
        const usersRes = await fetch(`${API_URL}/admin/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log("Users response:", usersRes.status);
        if (!usersRes.ok) throw new Error("Failed to fetch users");
        const usersData = await usersRes.json();
        setUsers(usersData);

        //Fetch boards List with authentication header
        const boardsRes = await fetch(`${API_URL}/admin/boards`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!boardsRes.ok) throw new Error("Failed to fetch boards");

        const boardsData = await boardsRes.json();
        setBoards(boardsData);
      } catch (err) {
        // Log error and set error state if fetching fails
        console.error(err);
        setError("Failed to fetch admin data");
      }
    };
    // Call the function to fetch data
    fetchAdminData();
  }, []); // Empty dependency array means this runs only once on mount

  //functions to delete a user by ID after user confirmation
  const deleteUser = async (id: string) => {
    
    if (!confirm("Delete user?")) return; //ask for confirmation before deleting
    try{
//Delete user from the server
    await fetch(`${API_URL}/admin/user/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    // Update state to remove the deleted user
  setUsers((prev) => prev.filter((u: any) => u._id !== id));



   // Update boards state by removing any board that belonged to the deleted user
    setBoards((prev) => prev.filter((b: any) => b.user?._id !== id));
  } catch (error) {
      console.error("Error deleting user:", error);
      alert("Failed to delete user");
    }
  };

  // Function to delete a board by ID after user confirmation
  const deleteBoard = async (id: string) => {
    if (!confirm("Delete board?")) return; //ask for confirmation before deleting
    await fetch(`${API_URL}/admin/board/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    // Update state to remove the deleted board
    setBoards(boards.filter((b: any) => b._id !== id));
  };

  // State to track which user is currently being edited (by user ID)
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  //  // State to hold the new email address when editing a user
  const [newEmail, setNewEmail] = useState("");
  // Function to start editing a user by setting the editingUserId state
  const startEditUser = (user: any) => {
    setEditingUserId(user._id);
    setNewEmail(user.email);
  };
  // Function to save the updated user email to the server
  const saveUserUpdate = async () => {
    if (!editingUserId) return; // If no user is being edited, do nothing
    const res = await fetch(`${API_URL}/admin/user/${editingUserId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ email: newEmail }),
    });
    if (res.ok) {
      // If update is successful, update the users state with the new email
      const updatedUser = await res.json();
      setUsers(users.map((u) => (u._id === updatedUser._id ? updatedUser : u)));
      setEditingUserId(null);
    } else {
      alert("Failed to update user");
    }
  };
  return (
    <>
      <Header />
      {/* Tabs section */}
      <div className="admin-tabs">
  <button
    className={activeTab === "users" ? "active-tab" : ""}
    onClick={() => setActiveTab("users")}
  >
   {t("Users")}
  </button>
  <button
    className={activeTab === "boards" ? "active-tab" : ""}
    onClick={() => setActiveTab("boards")}
  >
    {t("Boards")}
  </button>
</div>
      
      <div  className="table-wrapper d-flex justify-content-center">
        {/* Show error message if any */}
        {error && <p >{error}</p>}
        {activeTab === "users" && ( //Tab users
        //  Users section 
        <section>
          <h3 className="container mb-4">{t("Users")}</h3>
          <div className="table-section-wrapper ">
            <table className="table-section table table-bordered w-auto ">
              <thead >
                <tr >
                  <th >{t("Email")}</th>
                  <th className="fs-6">{t("Act")}</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id} >
                    <td >
                      {editingUserId === user._id ? (
                        <input
                          type="email"
                          value={newEmail}
                  
                          onChange={(e) => setNewEmail(e.target.value)}
                        />
                      ) : (
                        user.email
                      )}
                    </td>
                    <td >
                      {editingUserId === user._id ? (
                        // Show Save and Cancel buttons during editing
                        <>
                          <button
                          style={{ marginLeft: "8px" }}
                            onClick={saveUserUpdate}
                          >
                           <FaCheck />
                          </button>
                          <button
                          style={{ marginLeft: "8px" }}
                            onClick={() => setEditingUserId(null) }
                          >
                            <FaTimes color="red" />
                          </button>
                        </>
                      ) : (
                        // Show Edit and Delete buttons when not editing
                        <>
                          <button
                           style={{ marginLeft: "8px" }}
                              onClick={() => startEditUser(user)}
                          >
                            <FaEdit />
                          </button>
                          <button
                            style={{ marginLeft: "8px" }}
                            onClick={() => deleteUser(user._id)}
                          >
                             <FaTimes color="red" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        )}
        {activeTab === "boards" && (//Tab Boards
        // Boards Section
        
        <section >
          <h3 className="container mb-4">{t("Boards")}</h3>
          <div className="table-section-wrapper">
            <table className="table-section table table-bordered w-auto">
  <thead >
    <tr  style={{ fontSize: isMobile ? "8px" : "18px" }}>
      <th>{t("Board ID")}</th>
      <th>{t("Owner")}r</th>
      <th >{t("Act")}</th>
    </tr>
  </thead>
  <tbody>
    {boards.map((board) => (
      <tr key={board._id}>
        <td>{board._id}</td>
        <td>{board.user?.email || "Unknown"}</td>
        <td>
          <button onClick={() => deleteBoard(board._id)}> <FaTimes color="red" /></button>
        </td>
      </tr>
    ))}
  </tbody>
</table>
          </div>
        </section>
        )}
      </div>
    </>
  );
};

export default AdminPage;
