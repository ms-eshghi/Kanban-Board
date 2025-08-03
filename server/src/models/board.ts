//Mongoose schema definitions for the Board model, including nested Column and Card subdocuments.
//Each board belongs to a user and contains columns, which in turn contain cards.
//Card and Column are defined as subdocuments with their own schemas and validations.

import mongoose, { Document, Schema } from "mongoose";


//Define the structure of a Card subdocument
interface ICard extends mongoose.Types.Subdocument {
  content: string;
  createdAt?: Date;
  color: String;
}

//Define the schema for a Card, with default color and timestamps
const CardSchema = new Schema<ICard>(
  {
    content: { type: String, required: true },
    color: { type: String, default: "#ffffff" }, // Default color is white
  },
  { timestamps: true } //Automatically add createdAt and updatedAt fields
);

//Define the structure of a Column subdocument
interface IColumn extends mongoose.Types.Subdocument {
  title: string;
  cards: mongoose.Types.DocumentArray<ICard>; // Array of Card subdocuments
}

//Define the schema for a Column, which contains a title and an array of cards
const ColumnSchema = new Schema<IColumn>({
  title: { type: String, required: true },
  cards: [CardSchema],
});

// Define the structure of a Board document
export interface IBoard extends Document {
  user: mongoose.Types.ObjectId; //Reference to the User who owns the board
  columns: mongoose.Types.DocumentArray<IColumn>;
}

//Define the schema for a Board, which belongs to a user and contains columns
const BoardSchema = new Schema<IBoard>({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, //Reference to the User model
  columns: [ColumnSchema],
});

export const Board = mongoose.model<IBoard>("Board", BoardSchema);
