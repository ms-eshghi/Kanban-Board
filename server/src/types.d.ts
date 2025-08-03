import express from "express";
import { Request } from "express";

// Declare a global augmentation of the Express namespace
// This allows us to extend the default Express Request interface
// so that we can add custom properties like "user"

declare global {
  namespace Express {
    interface Request {
      //Extend the Request interface to include a user property
      // This is useful for authentication middleware to attach user info
      // after verifying a JWT or session
      user?: {
        id: string; // User ID
        email: string; // User email
      };
    }
  }
}
