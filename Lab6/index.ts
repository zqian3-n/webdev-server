import type { Express } from "express";
import mongoose from "mongoose";
import TodoModel from "./model";

function todoFields(body: Record<string, unknown>) {
  const fields: { title?: string; completed?: boolean; description?: string } =
    {};
  if (typeof body?.title === "string") fields.title = body.title.trim();
  if (typeof body?.completed === "boolean") fields.completed = body.completed;
  if (typeof body?.description === "string")
    fields.description = body.description;
  return fields;
}

export default function Lab6(app: Express, connectionConfigured = Boolean(process.env.DATABASE_CONNECTION_STRING)) {
  app.get("/lab6/status", (_req, res) => {
    res.json({
      mongo: mongoose.connection.readyState === 1,
      database: mongoose.connection.name,
      note: connectionConfigured
        ? "DATABASE_CONNECTION_STRING is configured."
        : "DATABASE_CONNECTION_STRING is not set.",
    });
  });

  app.get("/lab6/todos", async (req, res) => {
    const { completed } = req.query;
    if (
      completed !== undefined &&
      completed !== "true" &&
      completed !== "false"
    ) {
      res.status(400).json({ message: "Use true or false for completed." });
      return;
    }
    const filter =
      completed === undefined ? {} : { completed: completed === "true" };
    res.json(await TodoModel.find(filter));
  });

  app.get("/lab6/todos/:id", async (req, res) => {
    const todo = await TodoModel.findById(req.params.id);
    if (!todo) {
      res.sendStatus(404);
      return;
    }
    res.json(todo);
  });

  app.post("/lab6/todos", async (req, res) => {
    const fields = todoFields(req.body);
    if (!fields.title) {
      res.status(400).json({ message: "Enter a todo title." });
      return;
    }
    res.status(201).json(await TodoModel.create(fields));
  });

  app.put("/lab6/todos/:id", async (req, res) => {
    const fields = todoFields(req.body);
    if (!Object.keys(fields).length || fields.title === "") {
      res.status(400).json({ message: "Provide a valid todo update." });
      return;
    }
    const todo = await TodoModel.findByIdAndUpdate(
      req.params.id,
      { $set: fields },
      {
        new: true,
        runValidators: true,
      },
    );
    if (!todo) {
      res.sendStatus(404);
      return;
    }
    res.json(todo);
  });

  app.delete("/lab6/todos/:id", async (req, res) => {
    const todo = await TodoModel.findByIdAndDelete(req.params.id);
    res.sendStatus(todo ? 204 : 404);
  });
}
