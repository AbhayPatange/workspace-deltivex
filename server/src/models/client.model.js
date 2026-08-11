import mongoose from "mongoose";

const { Schema } = mongoose;

export const CLIENT_STATUSES = ["Lead", "Active", "Inactive", "Completed"];

const clientSchema = new Schema(
  {
    companyName: { type: String, required: true, trim: true },
    contactPerson: { type: String, default: "" },
    email: { type: String, default: "", lowercase: true, trim: true },
    phone: { type: String, default: "" },
    website: { type: String, default: "" },
    notes: { type: String, default: "" },
    status: { type: String, enum: CLIENT_STATUSES, default: "Lead" },

    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

const Client = mongoose.model("Client", clientSchema);
export default Client;
