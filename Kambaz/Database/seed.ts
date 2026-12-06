import "dotenv/config";
import mongoose from "mongoose";
import db from "./index";
import UserModel from "../Users/model";
import CourseModel from "../Courses/model";
import ModuleModel from "../Modules/model";
import AssignmentModel from "../Assignments/model";
import EnrollmentModel from "../Enrollments/model";
import TodoModel from "../../Lab6/model";
import { hashPassword } from "../Users/passwords";

const password = process.env.KAMBAZ_DEMO_PASSWORD;
if (!password) throw new Error("Set KAMBAZ_DEMO_PASSWORD before importing the demo users.");

// Display IDs from zqian3-n/webdev-client A5 People: app/(kambaz)/database/users.json.
const demoLoginIds: Record<string, string> = {
  "123": "001234561S",
  "234": "001234562S",
  "345": "001234563S",
  "456": "001234564S",
  "567": "001234565S",
  "678": "001234566F",
  "789": "001234567F",
  "890": "001234568S",
  "999": "001234569A",
};

const seenUsernames = new Set<string>();
const users = db.users.map((user) => {
  let username = user.username;
  if (seenUsernames.has(username)) {
    const suffix = user.role.toLowerCase();
    username = user.username + "_" + suffix;
    if (seenUsernames.has(username)) username += "_" + user._id;
    console.log("Demo account " + user._id + " uses username " + username);
  }
  seenUsernames.add(username);
  return { ...user, username, loginId: demoLoginIds[user._id] || user.loginId, password: hashPassword(password) };
});
const todos = [
  { _id: "todo-1", title: "Learn MongoDB", completed: false, description: "" },
  { _id: "todo-2", title: "Connect the database", completed: true, description: "" },
  { _id: "todo-3", title: "Practice Mongoose queries", completed: false, description: "" },
];

try {
  await mongoose.connect(process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/kambaz");
  await UserModel.init();
  await EnrollmentModel.init();
  const collections = [
    ["users", UserModel, users],
    ["courses", CourseModel, db.courses],
    ["modules", ModuleModel, db.modules],
    ["assignments", AssignmentModel, db.assignments],
    ["enrollments", EnrollmentModel, db.enrollments],
    ["todos", TodoModel, todos],
  ] as const;
  for (const [name, model, rows] of collections) {
    let inserted = 0;
    for (const row of rows) {
      // Existing documents and user edits survive repeated imports.
      const result = await model.updateOne(
        { _id: row._id }, { $setOnInsert: row },
        { upsert: true, setDefaultsOnInsert: true, runValidators: true },
      );
      inserted += result.upsertedCount;
    }
    console.log(name + ": " + inserted + " inserted, " + (rows.length - inserted) + " already present");
  }
  let filledLoginIds = 0;
  for (const [_id, loginId] of Object.entries(demoLoginIds)) {
    const result = await UserModel.updateOne(
      { _id, $or: [{ loginId: "" }, { loginId: null }, { loginId: { $exists: false } }] },
      { $set: { loginId } },
    );
    filledLoginIds += result.modifiedCount;
  }
  console.log("Demo login IDs filled: " + filledLoginIds);
} catch (error) {
  console.error(error.code === 11000
    ? "A demo username or enrollment conflicts with existing data. Existing documents were not overwritten."
    : "Demo import failed. Check database access and the configured environment variables.");
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
