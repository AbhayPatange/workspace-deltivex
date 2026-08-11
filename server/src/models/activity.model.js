import mongoose from "mongoose";

const { Schema } = mongoose;

/**
 * Immutable audit log. Records are created only via activity.service.js
 * and are never updated or deleted through the API.
 */
const activitySchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    action: { type: String, required: true }, // e.g. "project.created"
    resource: { type: String, required: true }, // e.g. "Project"
    resourceId: { type: Schema.Types.ObjectId },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

activitySchema.index({ createdAt: -1 });

const Activity = mongoose.model("Activity", activitySchema);
export default Activity;
