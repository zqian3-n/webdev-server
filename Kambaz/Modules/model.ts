import mongoose from "mongoose";
import schema from "./schema";

const model: mongoose.Model<any> = mongoose.models.ModuleModel || mongoose.model("ModuleModel", schema);
export default model;
