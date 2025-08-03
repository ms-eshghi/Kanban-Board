//Board page for displaying and managing columns and cards
// This page allows users to add, remove, and rename columns,
// This page allows users to add, remove, and move cards with choosing colors,
// as well as move cards between columns.
import { useState, useEffect } from "react";
import { FaTrashAlt, FaArrowUp, FaArrowDown, FaTimes } from "react-icons/fa";
import "../../public/css/board.css";
import { FaBars } from "react-icons/fa";
import { API_URL } from "./Api&Interfaces";
import type { BoardData, Column } from "./Api&Interfaces";
import Header from "./Header";


function Board() {
  // State to hold the board data and new column title
  // This is used to manage the board's columns and cards
  const [board, setBoard] = useState<BoardData | null>(null);
  const [newColTitle, setNewColTitle] = useState<string>("");
  // Token for authentication
  const token = localStorage.getItem("token") || "";
  // State to hold new card content and color
  // This is used to add new cards to the columns
  const [newCardContent, setNewCardContent] = useState<
    Record<string, { content: string; color: string }>
  >({});

 // State for tracking which column is currently being edited (for renaming)
  const [editingColId, setEditingColId] = useState<string | null>(null);
   // State to manage column menu UI modes ("none", "add", "rename", "menu") per column
  const [columnMenuState, setColumnMenuState] = useState<{
    [colId: string]: "none" | "add" | "rename" | "menu";
  }>({});

  //Fetch the board data on component mount when token changes
  useEffect(() => {
    // If no token, redirect to login
    if (!token) {
      window.location.href = "/login";
      return;
    }
//fetch the board data from the API
    fetch(`${API_URL}/board`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        console.log("Response status:", res.status);
        //if unauthorized, remove token and redirect to login
        if (!res.ok) {
          if (res.status === 401) {
            localStorage.removeItem("token");
            window.location.href = "/login";
          }
          throw new Error("Failed to fetch board");
        }
        return res.json();
      })
      .then((data) => {
        console.log("Board data:", data);
        setBoard(data);
      })
      .catch((err) => {
        console.error(err);
      });
  }, [token]);

  // Add new column with the specified title
  const addColumn = async () => {
    if (!newColTitle || !board) return;
    const res = await fetch(`${API_URL}/column`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title: newColTitle }),
    });
    if (!res.ok) {
      console.error("Failed to add column");
      return;
    }
    // Fetch the updated board after adding the column
 const updatedBoard = (await res.json()) as BoardData;
if (!updatedBoard.columns) {
  console.error("Updated board data is invalid");
  return;
}
setBoard(updatedBoard);

    setNewColTitle("");
  };
  //Remove a column by its ID
  const removeColumn = async (colId: string) => {
    await fetch(`${API_URL}/column/${colId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    // Refetch the board data after removing the column
    const res = await fetch(`${API_URL}/board`, {
      headers: { Authorization: `Bearer ${token}` },
    });
const updatedBoard = (await res.json()) as BoardData;
if (!updatedBoard.columns) {
  console.error("Updated board data is invalid");
  return;
}
setBoard(updatedBoard);

  };

// Rename a column by its ID
  const [renameTitles, setRenameTitles] = useState<{ [id: string]: string }>(
    {}
  );
  
  // This function is called when the user double-clicks on a column title
  const renameColumn = async (colId: string) => {
    const title = renameTitles[colId];
    if (!title) return;

    await fetch(`${API_URL}/column/${colId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title }),
    });
//Refetch the board data after renaming the column
    const res = await fetch(`${API_URL}/board`, {
      headers: { Authorization: `Bearer ${token}` },
    });
   const updatedBoard = (await res.json()) as BoardData;
if (!updatedBoard.columns) {
  console.error("Updated board data is invalid");
  return;
}
setBoard(updatedBoard);

  };

  // Add a new card to a column with given content and color
  const addCard = async (colId: string) => {
    const content = newCardContent[colId]?.content;
    const color = newCardContent[colId]?.color || "#ffffff";

    if (!content) return;
    const res = await fetch(`${API_URL}/column/${colId}/card`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ content, color }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Failed to add card:", errorText);
      return;
    }
// Update board state and reset input + close add card form
const updatedBoard = (await res.json()) as BoardData;
if (!updatedBoard.columns) {
  console.error("Updated board data is invalid");
  return;
}
setBoard(updatedBoard);

    setNewCardContent({
      ...newCardContent,
      [colId]: { content: "", color: "#ffffff" },
    });
    setColumnMenuState({ ...columnMenuState, [colId]: "none" });
  };

  // Move card within the same column by arrow keys 
  const moveCard = (
    fromColIdx: number,
    cardIdx: number,
    toColIdx: number,
    toCardIdx: number | null = null
  ) => {
    if (!board) return;
     // Deep clone columns to avoid direct mutation
    const newColumns = JSON.parse(JSON.stringify(board.columns));
    
    // Remove card from original location
    const [card] = newColumns[fromColIdx].cards.splice(cardIdx, 1);

    // Insert card into new location
    if (toCardIdx === null) {
      newColumns[toColIdx].cards.push(card);
    } else {
      newColumns[toColIdx].cards.splice(toCardIdx, 0, card);
    }
    updateBoard(newColumns);
  };

  // Send updated columns to the serverand update state
  // This function is called after adding, removing, or moving cards
  const updateBoard = async (columns: Column[]) => {
    const res = await fetch(`${API_URL}/board`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ columns }),
    });
const updatedBoard = (await res.json()) as BoardData;
if (!updatedBoard.columns) {
  console.error("Updated board data is invalid");
  return;
}
setBoard(updatedBoard);

  };
  
  //remove a card by its ID
  // This function is called when the user clicks the close button on a card
  const removeCard = async (colId: string, cardId: string) => {
    await fetch(`${API_URL}/column/${colId}/card/${cardId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
// Refetch the board data after removing the card
    const res = await fetch(`${API_URL}/board`, {
      headers: { Authorization: `Bearer ${token}` },
    });
   const updatedBoard = (await res.json()) as BoardData;
if (!updatedBoard.columns) {
  console.error("Updated board data is invalid");
  return;
}
setBoard(updatedBoard);

  };
  // Move card to another column by API call the refetches the board data
  // This function is called when the user selects a column from the dropdown
  const moveCardToColumn = async (
    fromColId: string,
    cardId: string,
    toColId: string
  ) => {
    await fetch(
      `${API_URL}/column/${fromColId}/card/${cardId}/move/${toColId}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
// Refetch the board data after moving the card
    const res = await fetch(`${API_URL}/board`, {
      headers: { Authorization: `Bearer ${token}` },
    });
   const updatedBoard = (await res.json()) as BoardData;
if (!updatedBoard.columns) {
  console.error("Updated board data is invalid");
  return;
}
setBoard(updatedBoard);

  };

  //Render Loading if board is not yet loaded
  if (!board) return <p>Loading board...</p>;

  return (
    <div>
      <Header />
      {/* Section for adding new columns */}
      <div className="board-container">
        <div className="add-column-section">
          <label htmlFor="newCol" className="add-column-label">
            New Column
          </label>
          <input
            id="newCol"
            type="text"
            placeholder="Column title"
            value={newColTitle}
            onChange={(e) => setNewColTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                addColumn();
              }
            }}
          />
          <button onClick={addColumn}>Add</button>
        </div>
        {/* Container holding all column */}

        <div className="columns-wrapper">
          {board.columns.map((col, colIdx) => (
            <div
              key={col._id}
              className="column"
              style={{
                backgroundColor: `hsl(${(colIdx * 80) % 360}, 60%, 90%)`,
              }}
            >
              {/*Column header with title and controls*/}
              <div className="column-header ">
                <div className="left-header">
                  <button
                    className="delete-column-button icon-button"
                    onClick={() => removeColumn(col._id)}
                  >
                    <FaTimes color="red" />
                  </button>
                   {/* Editable column title */}
                  {editingColId === col._id ? (
                    <input
                      type="text"
                      value={renameTitles[col._id] || ""}
                      autoFocus
                      onChange={(e) =>
                        setRenameTitles({
                          ...renameTitles,
                          [col._id]: e.target.value,
                        })
                      }
                      onBlur={() => {
                        renameColumn(col._id);
                        setEditingColId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          renameColumn(col._id);
                          setEditingColId(null);
                        } else if (e.key === "Escape") {
                          setEditingColId(null);
                        }
                      }}
                    />
                  ) : (
                    <h3
                      className="title-column"
                      onDoubleClick={() => {
                        setEditingColId(col._id);
                        setRenameTitles({
                          ...renameTitles,
                          [col._id]: col.title,
                        });
                      }}
                      title="Double-click to rename"
                      style={{ cursor: "text" }}
                    >
                      {col.title}
                    </h3>
                  )}
                </div>
                 {/* Column menu button */}
                <div className="column-menu" style={{ position: "relative" }}>
                  <button
                    onClick={() =>
                      setColumnMenuState((prev) => ({
                        ...prev,
                        [col._id]: prev[col._id] === "menu" ? "none" : "menu",
                      }))
                    }
                    className="menu-button"
                  >
                    <FaBars />
                  </button>

                   {/* Dropdown menu options */}
                  {columnMenuState[col._id] === "menu" && (
                    <div className="dropdown-menu" tabIndex={0}>
                      <button
                        onClick={() =>
                          setColumnMenuState((prev) => ({
                            ...prev,
                            [col._id]: "add",
                          }))
                        }
                      >
                        Add Card
                      </button>
                      <br />
                      <button
                        onClick={() => {
                          setEditingColId(col._id);
                          setRenameTitles((prev) => ({
                            ...prev,
                            [col._id]: col.title,
                          }));
                          setColumnMenuState((prev) => ({
                            ...prev,
                            [col._id]: "none",
                          })); // Close menu
                        }}
                      >
                        Rename Column
                      </button>
                    </div>
                  )}

                  {/* Rename column input form */}
                  {columnMenuState[col._id] === "rename" && (
                    <div>
                      <input
                        type="text"
                        placeholder="New column title"
                        className="rename-input"
                        value={renameTitles[col._id] || ""}
                        onChange={(e) =>
                          setRenameTitles({
                            ...renameTitles,
                            [col._id]: e.target.value,
                          })
                        }
                      />
                      <button onClick={() => renameColumn(col._id)}>
                        Rename
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="divider"></div>

              {/* Add Card Form shown when 'Add Card' menu is active*/}
              {columnMenuState[col._id] === "add" && (
                <div className="add-card-form">
                  <button
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      marginLeft: "5px",
                      cursor: "pointer",
                    }}
                    onClick={() =>
                      setColumnMenuState((prev) => ({
                        ...prev,
                        [col._id]: "none",
                      }))
                    }
                  >
                    {/* close Icon */}
                    <FaTimes color="red" />  
                  </button>
                  <input
                    type="text"
                    placeholder="Card content"
                    value={newCardContent[col._id]?.content || ""}
                    onChange={(e) =>
                      setNewCardContent({
                        ...newCardContent,
                        [col._id]: {
                          ...newCardContent[col._id],
                          content: e.target.value,
                        },
                      })
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        addCard(col._id);
                      }
                    }}
                  />
 {/* Choosing color of card */}
                  <input
                    type="color"
                    value={newCardContent[col._id]?.color || "#ffffff"}
                    onChange={(e) =>
                      setNewCardContent({
                        ...newCardContent,
                        [col._id]: {
                          ...newCardContent[col._id],
                          color: e.target.value,
                        },
                      })
                    }
                  />

                  <button
                    onClick={() => {
                      addCard(col._id);
                      setColumnMenuState((prev) => ({
                        ...prev,
                        [col._id]: "none",
                      }));

                      setNewCardContent((prev) => ({
                        ...prev,
                        [col._id]: { content: "", color: "#ffffff" },
                      }));
                    }}
                  >
                    Add
                  </button>
                </div>
              )}
              {/* Display Cards */}
              
              {col.cards.map((card, cardIdx) => (
                <div
                  key={card._id}
                  className="card"
                  style={{ backgroundColor: card.color }}
                >
                  <div>{card.content}</div>
                  {/* divider */}
                  <div className="divider"></div>
                  {/*Remove card*/}
                  <div className="card-buttons">
                    <button
                      className="icon-button"
                      onClick={() => removeCard(col._id, card._id)}
                    >
                      {/* Delete Card Icon */}
                      <FaTrashAlt color="black" />
                    </button>
                    {/*Move Card Buttons*/}
                    <button
                      className="icon-button"
                      onClick={() =>
                        moveCard(colIdx, cardIdx, colIdx, cardIdx - 1)
                      }
                    >
                      <FaArrowUp color="black" />
                    </button>
                    <button
                      className="icon-button"
                      onClick={() =>
                        moveCard(colIdx, cardIdx, colIdx, cardIdx + 1)
                      }
                    >
                      <FaArrowDown color="black" />
                    </button>
                   

                    <select
                      value=""
                      onChange={(e) => {
                        const targetColId = e.target.value;
                        if (targetColId) {
                          moveCardToColumn(col._id, card._id, targetColId);
                        }
                      }}
                    >
                      <option value="">Move to...</option>
                      {board.columns
                        .filter((targetCol) => targetCol._id !== col._id)
                        .map((targetCol) => (
                          <option key={targetCol._id} value={targetCol._id}>
                            {targetCol.title}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>


      </div>
    </div>
  );
}

export default Board;
