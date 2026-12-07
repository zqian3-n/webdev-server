import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

const cardSchema = new mongoose.Schema({
  _id: { type: String, default: randomUUID },
  username: { type: String, required: true, unique: true },
  firstName: { type: String, default: "" },
  lastName: { type: String, default: "" },
  email: { type: String, default: "" },
  dob: { type: String, default: "" },
  loginId: { type: String, default: "" },
  section: { type: String, default: "" },
  lastActivity: { type: String, default: "" },
  totalActivity: { type: String, default: "" },
  role: { type: String, default: "STUDENT", immutable: true },
  fixture: { type: Boolean, default: false, immutable: true, select: false },
}, { collection: "classroom_directory", versionKey: false });

export const Card: mongoose.Model<any> = mongoose.model("ClassroomCard", cardSchema);
export const Proof = mongoose.model("ClassroomProof", new mongoose.Schema({
  _id: { type: String, required: true },
  digest: { type: String, required: true, select: false },
}, { collection: "classroom_proofs", versionKey: false }));
