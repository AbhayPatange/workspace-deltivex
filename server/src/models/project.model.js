import mongoose from "mongoose";

const { Schema } = mongoose;

export const PROJECT_STATUSES = ["Planning", "Active", "On Hold", "Completed", "Archived"];
export const PROJECT_PRIORITIES = ["Low", "Medium", "High", "Critical"];

const projectSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },

    status: { type: String, enum: PROJECT_STATUSES, default: "Planning" },
    priority: { type: String, enum: PROJECT_PRIORITIES, default: "Medium" },

    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    members: [{ type: Schema.Types.ObjectId, ref: "User" }],
    client: { type: Schema.Types.ObjectId, ref: "Client" },

    startDate: { type: Date },
    deadline: { type: Date },
    progress: { type: Number, min: 0, max: 100, default: 0 },

    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

projectSchema.index({ name: "text", description: "text" });

const Project = mongoose.model("Project", projectSchema);
export default Project;
