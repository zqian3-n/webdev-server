import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

const todoSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    title: { type: String, trim: true, required: true },
    completed: { type: Boolean, default: false },
    description: { type: String, default: "" },
  },
  { collection: "todos", versionKey: false },
);

export default mongoose.model("TodoModel", todoSchema);
