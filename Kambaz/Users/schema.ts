import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const userSchema = new mongoose.Schema(
  {
    _id: { type: String, default: uuidv4 },
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    firstName: { type: String, default: "" },
    lastName: { type: String, default: "" },
    email: { type: String, default: "" },
    dob: { type: String, default: "" },
    role: { type: String, default: "STUDENT" },
    loginId: { type: String, default: "" },
    section: { type: String, default: "" },
    lastActivity: { type: String, default: "" },
    totalActivity: { type: String, default: "" },
  },
  { collection: "users", versionKey: false },
);
export default userSchema;
