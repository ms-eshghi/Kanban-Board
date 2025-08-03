
// Shared type definitions and API configuration for board-related data.

export const API_URL = "http://localhost:5000/api";

export interface Card {
  _id: string;
  content: string;
  createdAt?: string;
  color: string;
}

export interface Column {
  _id: string;
  title: string;
  cards: Card[];
}

export interface BoardData {
  _id: string;
  user: string;
  columns: Column[];
}