import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const enrollmentSchema = new mongoose.Schema(
  {
    _id: { type: String, default: uuidv4 },
    user: { type: String, ref: "UserModel", required: true },
    course: { type: String, ref: "CourseModel", required: true },
  },
  { collection: "enrollments", versionKey: false },
);
enrollmentSchema.index({ user: 1, course: 1 }, { unique: true });
export default enrollmentSchema;
