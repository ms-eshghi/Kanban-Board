//cardController.ts is a controller for managing card operations
import { Request, Response } from "express";
import { Board } from "./board";
import mongoose from "mongoose";

// Move a card from one column to another
export const moveCardtoAnotherCol = async (
  req: Request<{
    fromColId: string;
    cardId: string;
    toColId: string;
  }>,
  res: Response
) => {
  const userId = req.user?.id; // Ensure user is authenticated
  const { fromColId, cardId, toColId } = req.params;

  try {
    //Find the board for the authenticated user
    const board = await Board.findOne({ user: userId });
    if (!board) return res.status(404).json({ message: "Board not found" });
    // Find the source and destination columns by their IDs
    const fromColumn = board.columns.id(fromColId);
    const toColumn = board.columns.id(toColId);
    if (!fromColumn || !toColumn) {
      return res.status(404).json({ message: "Column not found" });
    }
    // Find the card in the source column to move by its ID in the source column
    const card = fromColumn.cards.id(cardId);
    if (!card) return res.status(404).json({ message: "Card not found" });

    //Remove the card from the source column using its index
    const cardIndex = fromColumn.cards.findIndex(
      (c) => c._id.toString() === cardId
    );

    if (cardIndex > -1) {
      fromColumn.cards.splice(cardIndex, 1); //Remove by index
    }
    //Ensure the card is pull
    fromColumn.cards.pull({ _id: cardId });

    //Add the card to the destination column
    toColumn.cards.push(card);

    //Save the updated board to database
    await board.save();

    //Return the updated board in the response
    res.json(board);
  } catch (err) {
    //Handel unexpected errors
    res.status(500).json({ message: "Failed to move card", error: err });
  }
};
