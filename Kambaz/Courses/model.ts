import mongoose from "mongoose";
import schema from "./schema";

const model: mongoose.Model<any> = mongoose.models.CourseModel || mongoose.model("CourseModel", schema);
export default model;
