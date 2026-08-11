import mongoose from "mongoose";
import { ROLES } from "../utils/permissions.js";

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },

    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.EMPLOYEE,
      required: true,
      index: true,
    },

    // Additive overrides on top of the role's default permission set.
    // The role -> base permissions mapping lives in utils/permissions.js.
    permissions: [{ type: String }],

    avatar: { type: String, default: "" },
    phone: { type: String, default: "" },
    department: { type: String, default: "" },
    jobTitle: { type: String, default: "" },

    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },

    // Password reset flow
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },

    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function toSafeJSON() {
  const obj = this.toObject({ virtuals: false });
  delete obj.passwordHash;
  delete obj.passwordResetTokenHash;
  delete obj.passwordResetExpires;
  delete obj.__v;
  return obj;
};

const User = mongoose.model("User", userSchema);
export default User;
