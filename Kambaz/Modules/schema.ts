import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const lessonSchema = new mongoose.Schema(
  {
    _id: { type: String, default: uuidv4 },
    name: { type: String, default: "" },
    description: { type: String, default: "" },
    module: { type: String, default: "" },
  },
  { versionKey: false },
);
const moduleSchema = new mongoose.Schema(
  {
    _id: { type: String, default: uuidv4 },
    name: { type: String, default: "New Module" },
    description: { type: String, default: "" },
    course: { type: String, ref: "CourseModel", required: true },
    lessons: { type: [lessonSchema], default: [] },
  },
  { collection: "modules", versionKey: false },
);
export default moduleSchema;
