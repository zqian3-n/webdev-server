import mongoose from "mongoose";
import schema from "./schema";

const model: mongoose.Model<any> = mongoose.models.UserModel || mongoose.model("UserModel", schema);
export default model;
