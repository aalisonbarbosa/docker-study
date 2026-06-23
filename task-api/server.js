import express from "express";
import Task from "./models/task.js";
import mongoose from "mongoose";

const app = express();
app.use(express.json());

const MONGO_URI = "mongodb://mongo-db:27017/tasks-db";

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB running inside Docker container");
  } catch (err) {
    console.error("Database connection error:", err.message);
  }
};

connectDB();

app.get("/", async (req, res) => {
  try {
    const tasks = await Task.find();
    res.status(200).send(tasks);
  } catch (err) {
    res.status(500).send({
      message: "Failed to fetch tasks",
      error: err.message,
    });
  }
});

app.post("/", async (req, res) => {
  try {
    const task = await Task.create(req.body);
    res.status(201).send(task);
  } catch (err) {
    res.status(500).send({
      message: "Failed to create task",
      error: err.message,
    });
  }
});

app.put("/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).send({
        message: "Task not found",
      });
    }

    task.completed = !task.completed;
    await task.save();

    res.status(200).send(task);
  } catch (err) {
    res.status(500).send({
      message: "Failed to update task",
      error: err.message,
    });
  }
});

app.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).send({
        message: "Task not found",
      });
    }

    res.status(200).send({
      message: "Task deleted successfully",
    });
  } catch (err) {
    res.status(500).send({
      message: "Failed to delete task",
      error: err.message,
    });
  }
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
