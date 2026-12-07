import "dotenv/config";
import express from "express";
import cors from "cors";
import session from "express-session";
import mongoose from "mongoose";
import Hello from "../Hello";
import Lab5 from "../Lab5";
import Lab6 from "../Lab6";
import CourseRoutes from "../Kambaz/Courses/routes";
import ModuleRoutes from "../Kambaz/Modules/routes";
import AssignmentRoutes from "../Kambaz/Assignments/routes";
import EnrollmentRoutes from "../Kambaz/Enrollments/routes";
import { hashPassword } from "../Kambaz/Users/passwords";
import { Card } from "./models";
import classroomUsers from "./routes";
import { initializeClassroom } from "./seed";

const database = "kambaz_a6_classroom";
const uri = process.env.CLASSROOM_DATABASE_CONNECTION_STRING;
const secret = process.env.CLASSROOM_SESSION_SECRET;
const fixturePassword = process.env.CLASSROOM_FIXTURE_PASSWORD;
const production = process.env.SERVER_ENV === "production" || process.env.NODE_ENV === "production";
if (!uri || !/^mongodb(?:\+srv)?:\/\/[^/?#]+\/kambaz_a6_classroom(?:\?[^#]*)?$/.test(uri)) {
  throw new Error("Configure CLASSROOM_DATABASE_CONNECTION_STRING with the dedicated classroom database path.");
}
if (!secret || secret.length < 32 || secret === process.env.SESSION_SECRET) {
  throw new Error("Provide an independent CLASSROOM_SESSION_SECRET of at least 32 characters.");
}
if (fixturePassword && (fixturePassword === secret || fixturePassword === process.env.KAMBAZ_DEMO_PASSWORD)) {
  throw new Error("Provide independent classroom fixture credentials.");
}
if (production && !process.env.CLIENT_URL) throw new Error("Set CLIENT_URL to the classroom frontend origin.");
await mongoose.connect(uri, { dbName: database, autoIndex: false, autoCreate: false });
if (mongoose.connection.name !== database) throw new Error("Unexpected classroom database.");
await initializeClassroom();
const app = express();
app.use(cors({ credentials: true, origin: process.env.CLIENT_URL || "http://localhost:3000" }));
app.use(session({ name: "classroom.sid", secret, resave: false, saveUninitialized: false,
  proxy: production, cookie: { httpOnly: true, sameSite: production ? "none" : "lax", secure: production,
    maxAge: 24 * 60 * 60 * 1000 } }));
app.use(express.json());
app.use((req, res, next) => {
  if (!req.session.currentUser) return next();
  Card.exists({_id: req.session.currentUser._id}).then(exists => {
    if (!exists) delete req.session.currentUser;
    next();
  }, next);
});
Hello(app);
Lab5(app);
Lab6(app, true);
classroomUsers(app, fixturePassword ? hashPassword(fixturePassword) : undefined);
CourseRoutes(app, Card);
EnrollmentRoutes(app, Card);
ModuleRoutes(app);
AssignmentRoutes(app);
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const invalid = ["ValidationError", "CastError", "SyntaxError"].includes(error.name);
  res.status(invalid ? 400 : 500).json({ message: invalid ? "Invalid request data" : "Unable to complete the request" });
});
app.listen(Number(process.env.PORT || 4000));
