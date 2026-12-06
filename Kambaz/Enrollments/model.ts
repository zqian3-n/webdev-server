import mongoose from "mongoose";
import schema from "./schema";

const model: mongoose.Model<any> = mongoose.models.EnrollmentModel || mongoose.model("EnrollmentModel", schema);
export default model;
