// User model schema definition using Mongoose.
// Import mongoose and relevant types for TypeScript support
import mongoose, { Document, Schema } from "mongoose";

// Define a TypeScript interface to represent a User document in MongoDB
interface IUser extends Document {
  email: string;
  password: string;
  isAdmin?: boolean;
}

const UserSchema = new Schema<IUser>({
  email: {
    type: String,
    unique: true, // Ensures no two users have the same email
    required: true,
  },
  password: { type: String, required: true },
  isAdmin: {
    type: Boolean, // By default, users are not admins
    default: false,
  },
});

export const User = mongoose.model<IUser>("User", UserSchema);
