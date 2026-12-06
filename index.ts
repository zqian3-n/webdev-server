import "dotenv/config";
import express from "express";
import cors from "cors";
import session from "express-session";
import mongoose from "mongoose";
import Hello from "./Hello";
import Lab5 from "./Lab5";
import Lab6 from "./Lab6";
import UserRoutes from "./Kambaz/Users/routes";
import CourseRoutes from "./Kambaz/Courses/routes";
import ModuleRoutes from "./Kambaz/Modules/routes";
import AssignmentRoutes from "./Kambaz/Assignments/routes";
import EnrollmentRoutes from "./Kambaz/Enrollments/routes";

const production = process.env.SERVER_ENV === "production";
if (production && (!process.env.DATABASE_CONNECTION_STRING || !process.env.SESSION_SECRET)) {
  throw new Error("Set DATABASE_CONNECTION_STRING and SESSION_SECRET on the server.");
}
const connectionString = process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/kambaz";
try {
  await mongoose.connect(connectionString);
  await mongoose.model("UserModel").init();
  await mongoose.model("EnrollmentModel").init();
} catch {
  console.error("Unable to connect to MongoDB. Check DATABASE_CONNECTION_STRING and database access.");
  process.exit(1);
}
const app = express();
app.use(cors({
  credentials: true,
  origin: process.env.CLIENT_URL || "http://localhost:3000",
}));
const sessionOptions: session.SessionOptions = {
  secret: process.env.SESSION_SECRET || "kambaz",
  resave: false,
  saveUninitialized: false,
};
if (production) {
  sessionOptions.proxy = true;
  sessionOptions.cookie = { sameSite: "none", secure: true };
}
app.use(session(sessionOptions));
app.use(express.json());
app.use("/api/users", (req, res, next) => {
  if (req.method !== "GET" && req.method !== "OPTIONS") {
    const accountRequest = {
      sessionCookieReceived: /(?:^|;\s*)connect\.sid=/.test(req.headers.cookie || ""),
      signedInAtStart: Boolean(req.session.currentUser?._id),
      authorizationReceived: Boolean(req.headers.authorization),
      passwordSupplied: typeof req.body?.password === "string" && req.body.password.length > 0,
    };
    res.on("finish", () => {
      const path = req.route?.path || "/api/users";
      if (res.statusCode === 401 || res.statusCode === 403) {
        console.info(req.method, path, res.statusCode, JSON.stringify(accountRequest));
      } else if (path === "/api/users/signup" || path === "/api/users/signin") {
        console.info(req.method, path, res.statusCode, "setCookie", res.hasHeader("set-cookie"));
      } else {
        console.info(req.method, path, res.statusCode);
      }
    });
  }
  next();
});

Hello(app);
Lab5(app);
Lab6(app);
UserRoutes(app);
CourseRoutes(app);
ModuleRoutes(app);
AssignmentRoutes(app);
EnrollmentRoutes(app);
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.name === "ValidationError" || error.name === "CastError") {
    res.status(400).json({ message: "Invalid request data" });
  } else {
    res.status(500).json({ message: "Unable to complete the request" });
  }
});
app.listen(Number(process.env.PORT || 4000));
