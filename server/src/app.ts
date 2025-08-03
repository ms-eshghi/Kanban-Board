//Application: FullStack Kanban Board
// this code is part of a full-stack Kanban board application
import express, { Request, Response, NextFunction } from "express";
import mongoose, { Document, Schema } from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import auth, { AuthenticatedRequest } from "./middleware/auth";
import { User } from "./models/users";
import { Board } from "./models/board";
import { moveCardtoAnotherCol } from "./models/cardController";
import { isAdmin } from "./middleware/isAdmin";

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
app.use(cors());
app.use(express.json());

//
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret";

//------------ Start the server and connect to MongoDB -----------
mongoose
  .connect(process.env.MONGO_URI!)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => console.error(err));

//------------- Auth Routes -----------

// Register a new user ans associate empthy board
app.post("/api/register", async (req: Request, res: Response) => {
  const { email, password, isAdmin } = req.body;
  try {
    const hashed = await bcrypt.hash(password, 10); // Hash the password
    const user = new User({ email, password: hashed, isAdmin: !!isAdmin });
    await user.save();

    // Create an empty board for the user
    const board = new Board({ user: user._id, columns: [] });
    await board.save();

    res.status(201).send({ message: "User registered" });
  } catch {
    res.status(400).send({ error: "User exists or invalid data" });
  }
});
// Login route for users and admin
app.post("/api/login", async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).send({ error: "Invalid credentials" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).send({ error: "Invalid credentials" });

  const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET);
  res.send({ token, isAdmin: user.isAdmin });
});

//------------Admin Routes -----------
// Get current user info
app.get("/api/me", auth, async (req: AuthenticatedRequest, res: Response) => {
  const user = await User.findById(req.user?.id).select("-password");
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});
// Get all users for admin
app.get(
  "/api/admin/users",
  auth,
  isAdmin,
  async (req: Request, res: Response) => {
    try {
      const users = await User.find();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Error fetching users" });
    }
  }
);
// Get all boards for admin
app.get(
  "/api/admin/boards",
  auth,
  isAdmin,
  async (req: Request, res: Response) => {
    try {
      const boards = await Board.find({}).populate("user", "email");
      res.json(boards);
    } catch (error) {
      console.error("Error fetching boards:", error);
      res.status(500).json({ message: "Error fetching boards" });
    }
  }
);
// Update user email by ID
// This route allows an admin to update a user's email
app.put("/api/admin/user/:id", auth, async (req, res) => {
  try {
    const { email } = req.body;
    const id = req.params.id;
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { email },
      { new: true }
    );
    res.json(updatedUser);
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: "Server error" });
  }
});
// deleteUser by ID also deletes the user's board
// This route allows an admin to delete a user and their associated board
app.delete("/api/admin/user/:id", auth, async (req, res) => {
  try {
    const userId = req.params.id;

    // Delete the user
    await User.findByIdAndDelete(userId);

    // Delete the user's board
    await Board.deleteOne({ user: userId });

    res.json({ message: "User and associated board deleted successfully" });
  } catch (err) {
    console.error("Error deleting user and board:", err);
    res.status(500).json({ message: "Error deleting user and board" });
  }
});

// Delete a board by ID
app.delete(
  "/api/admin/board/:id",
  auth,
  isAdmin,
  async (req: Request, res: Response) => {
    await Board.findByIdAndDelete(req.params.id);
    res.json({ message: "Board deleted." });
  }
);

// Update a board by ID
app.put("/api/admin/board/:id", auth, async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  try {
    const board = await Board.findByIdAndUpdate(id, updates, { new: true });
    if (!board) return res.status(404).json({ error: "Board not found" });
    res.json(board);
  } catch (err) {
    res.status(500).json({ error: "Failed to update board" });
  }
});

//-----------Board Routes -----------
//
// Get the board for the current user
app.get(
  "/api/board",
  auth,
  async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.id;
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    try {
      const board = await Board.findOne({ user: req.user.id });
      if (!board) {
        return res.status(404).json({ error: "Board not found" });
      }
      res.status(200).json(board);
    } catch (err) {
      console.error("Error fetching board:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

//create a new column
app.post(
  "/api/column",
  auth,
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { title } = req.body;
    const board = await Board.findOne({ user: req.user.id });
    board?.columns.push({ title, cards: [] });
    await board?.save();
    res.send(board);
  }
);

// Update a column's title
app.put(
  "/api/column/:colId",
  auth,
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { title } = req.body;
    const board = await Board.findOne({ user: req.user.id });
    const column = board?.columns.id(req.params.colId);
    if (!column) return res.status(404).send({ error: "Column not found" });
    column.title = title;
    await board?.save();
    res.send(board);
  }
);

// Delete a column
app.delete(
  "/api/column/:colId",
  auth,
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const board = await Board.findOne({ user: req.user.id });
    const column = board?.columns.id(req.params.colId);
    if (!column) return res.status(404).send({ error: "Column not found" });
    board?.columns.pull(column);
    await board?.save();
    res.send(board);
  }
);

// Add a new card to a column
app.post(
  "/api/column/:colId/card",
  auth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized" });
      const { content, color } = req.body;
      const board = await Board.findOne({ user: req.user.id });
      if (!board) return res.status(404).send({ error: "Board not found" });
      const column = board.columns.id(req.params.colId);
      if (!column) return res.status(404).send({ error: "Column not found" });

      const newCard = column.cards.create({ content, color });
      column.cards.push(newCard);
      await board.save();

      res.send(board);
    } catch (error) {
      console.error("Error adding card:", error); // <--- logs detailed error
      res.status(500).json({ error: "Internal Server Error" });
    }
  }
);
//Delete a card from a column
app.delete(
  "/api/column/:colId/card/:cardId",
  auth,
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const board = await Board.findOne({ user: req.user.id });
    const column = board?.columns.id(req.params.colId);
    if (!column) return res.status(404).send({ error: "Column not found" });

    const card = column.cards.id(req.params.cardId);
    if (!card) return res.status(404).send({ error: "Card not found" });

    column.cards.pull(card);
    await board?.save();

    res.send(board);
  }
);

// Update entire board (used for drag/drop reordering, etc.)
app.patch(
  "/api/board",
  auth,
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { columns } = req.body;
    const board = await Board.findOne({ user: req.user.id });
    if (board) {
      board.columns = columns;
      await board.save();
    }
    res.send(board);
  }
);

// Move a card from one column to another
// This route is used to move a card from one column to another
// It requires the user to be authenticated and the card to exist in the specified columns

app.post(
  "/api/column/:fromColId/card/:cardId/move/:toColId",
  auth,
  moveCardtoAnotherCol
);
