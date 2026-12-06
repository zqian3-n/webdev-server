import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const assignmentSchema = new mongoose.Schema(
  {
    _id: { type: String, default: uuidv4 },
    title: { type: String, default: "New Assignment" },
    course: { type: String, ref: "CourseModel", required: true },
    description: { type: String, default: "" },
    points: { type: Number, default: 100 },
    due: { type: String, default: "" },
    available: { type: String, default: "" },
    availableUntil: { type: String, default: "" },
    group: { type: String, default: "ASSIGNMENTS" },
    displayGradeAs: { type: String, default: "Percentage" },
    submissionType: { type: String, default: "Online" },
    textEntry: { type: Boolean, default: false },
    websiteUrl: { type: Boolean, default: true },
    mediaRecordings: { type: Boolean, default: false },
    studentAnnotation: { type: Boolean, default: false },
    fileUploads: { type: Boolean, default: false },
    assignTo: { type: String, default: "Everyone" },
  },
  { collection: "assignments", versionKey: false },
);
export default assignmentSchema;
