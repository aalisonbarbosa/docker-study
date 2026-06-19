import express from "express";
import { Task } from "./models/task.js";

let tasks = [];

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).send(tasks);
});

app.post("/", (req, res) => {
  const task = new Task(req.body.title);

  tasks.push(task);

  res.status(201).send(task);
});

app.put("/:id", (req, res) => {
  const taskId = req.params.id;

  let task = tasks.find((t) => t.id === taskId);

  task.completed = !task.completed;

  res.status(200).send(task);
});

app.delete("/:id", (req, res) => {
  const taskId = req.params.id;

  tasks = tasks.filter((t) => t.id !== taskId);

  res.status(200).send({ message: "Task deleted successfully" });
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
