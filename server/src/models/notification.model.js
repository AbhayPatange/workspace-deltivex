import mongoose from "mongoose";

const { Schema } = mongoose;

export const NOTIFICATION_TYPES = [
  "task_assigned",
  "project_created",
  "task_due_soon",
  "comment_added",
  "project_completed",
  "added_to_project",
  "generic",
];

const notificationSchema = new Schema(
  {
    recipient: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: NOTIFICATION_TYPES, default: "generic" },
    message: { type: String, required: true },

    // Optional link back to the resource this notification is about.
    resourceType: { type: String }, // e.g. "Project", "Task"
    resourceId: { type: Schema.Types.ObjectId },

    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;
