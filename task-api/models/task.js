import mongoose from "mongoose";

const task = new mongoose.Schema({
  title: String,
  completed: {
    type: Boolean,
    default: false,
  },
});

const Task = mongoose.model("Task", task);
export default Task;
