import mongoose from "mongoose";

const { Schema } = mongoose;

export const TASK_STATUSES = ["Todo", "In Progress", "Review", "Completed"];
export const TASK_PRIORITIES = ["Low", "Medium", "High", "Critical"];

const commentSchema = new Schema(
  {
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true },
  },
  { timestamps: true }
);

const attachmentSchema = new Schema(
  {
    url: { type: String, required: true },
    name: { type: String, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User" },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const taskSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },

    project: { type: Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },

    priority: { type: String, enum: TASK_PRIORITIES, default: "Medium" },
    status: { type: String, enum: TASK_STATUSES, default: "Todo" },

    dueDate: { type: Date },

    attachments: [attachmentSchema],
    comments: [commentSchema],
  },
  { timestamps: true }
);

taskSchema.index({ title: "text", description: "text" });

const Task = mongoose.model("Task", taskSchema);
export default Task;
