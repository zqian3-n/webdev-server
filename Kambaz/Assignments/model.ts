import mongoose from "mongoose";
import schema from "./schema";

const model: mongoose.Model<any> = mongoose.models.AssignmentModel || mongoose.model("AssignmentModel", schema);
export default model;
