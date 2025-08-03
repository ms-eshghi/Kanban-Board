// Importing Response and NextFunction types from Express for typing the middleware
import { Response, NextFunction } from "express";
// Importing the custom AuthenticatedRequest type which includes user info
import { AuthenticatedRequest } from "./auth";
// Importing the User model to access user data in the database
import { User } from "../models/users";

// Middleware function to check if the user is an admin
export const isAdmin = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
     // If no user info in the request, return 401 Unauthorized
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    // Fetch the user from the database using the ID from the request
    const user = await User.findById((req as any).user?.id);
    
    // If user not found or user is not an admin, return 403 Forbidden
    if (!user || !user.isAdmin) {
      return res.status(403).json({ error: "Forbidden: Admins only" });
    }
 // User is authenticated and an admin, continue to next middleware
    next();
  } catch {
    // If an error occurs during the process, return 500 Internal Server Error
    res.status(500).json({ error: "Internal server error" });
  }
};
