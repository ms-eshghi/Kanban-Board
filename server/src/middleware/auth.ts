 // JWT authentication middleware that verifies token and attaches user info to the request.
// Import Express and types for request, response, and next function
import express, { Request, Response, NextFunction } from "express";
// Import JSON Web Token library for token verification
import jwt from "jsonwebtoken";
// Import dotenv to load environment variables from .env file
import dotenv from "dotenv";

// Load environment variables from .env file into process.env
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret";

// Get JWT secret key from environment variable or use default fallback
export interface AuthenticatedUser {
  id: string;
  email: string;
}
// Define a TypeScript interface representing the decoded user info from the token
export interface AuthenticatedRequest extends Request {
   user?: AuthenticatedUser;
}
// Extend Express Request interface to optionally include a user property
const auth =  (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token) return res.status(401).send({ error: "Unauthorized" });

  try {
    // Verify the token and decode the payload as an AuthenticatedUser
   const decoded = jwt.verify(token, JWT_SECRET) as AuthenticatedUser;
   console.log("Decoded token:", decoded);

   // Attach decoded user information to the request object
     (req as AuthenticatedRequest).user = decoded;

     // Call next middleware or route handler
    next();
  } catch {
    res.status(401).send({ error: "Unauthorized" });
  }
};

export default auth;


