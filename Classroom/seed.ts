import mongoose from "mongoose";
import db from "../Kambaz/Database";
import Courses from "../Kambaz/Courses/model";
import Modules from "../Kambaz/Modules/model";
import Assignments from "../Kambaz/Assignments/model";
import Enrollments from "../Kambaz/Enrollments/model";
import Todos from "../Lab6/model";
import { Card, Proof } from "./models";

export async function initializeClassroom() {
  await Promise.all([Card.createIndexes(), Proof.createIndexes(), Enrollments.createIndexes()]);
  const state = mongoose.connection.collection<{_id: string}>("classroom_setup");
  if (await state.findOne({ _id: "initial-fixtures-v1" })) return;
  const cards = db.users.map(({ password, ...user }, i) => ({
    ...user, fixture: true, username: user._id === "999" ? "nick_fury_admin" : user.username,
    loginId: "00123456" + (i + 1) + (user.role === "FACULTY" ? "F" : user.role === "ADMIN" ? "A" : "S"),
  }));
  const todos = ["Learn MongoDB", "Connect the database", "Practice Mongoose queries"]
    .map((title, i) => ({ _id: "todo-" + (i + 1), title, completed: i === 1, description: "" }));
  for (const [model, rows] of [
    [Card, cards], [Courses, db.courses], [Modules, db.modules],
    [Assignments, db.assignments], [Enrollments, db.enrollments], [Todos, todos],
  ] as const) {
    for (const row of rows) {
      await model.updateOne({ _id: row._id }, { $setOnInsert: row }, { upsert: true, runValidators: true });
    }
  }
  await state.updateOne({ _id: "initial-fixtures-v1" }, { $setOnInsert: { _id: "initial-fixtures-v1" } }, { upsert: true });
}
