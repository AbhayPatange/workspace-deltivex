import mongoose from "mongoose";

const { Schema } = mongoose;

const documentSchema = new Schema(
  {
    name: { type: String, required: true },
    url: { type: String, required: true }, // Cloudinary/S3 URL - never store file bytes in Mongo
    fileType: { type: String, default: "" },
    fileSize: { type: Number, default: 0 }, // bytes

    category: { type: String, default: "General" },
    project: { type: Schema.Types.ObjectId, ref: "Project" },

    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

const Document = mongoose.model("Document", documentSchema);
export default Document;
