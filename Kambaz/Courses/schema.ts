import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const courseSchema = new mongoose.Schema(
  {
    _id: { type: String, default: uuidv4 },
    name: { type: String, default: "New Course" },
    number: { type: String, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    department: { type: String, default: "" },
    credits: { type: Number, default: 3 },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    term: { type: String, default: "" },
  },
  { collection: "courses", versionKey: false },
);
export default courseSchema;
