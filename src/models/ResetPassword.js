import mongoose from "mongoose";
import User from "./User.js";


const resetPasswordSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  hashResetToken: { type: String, required: true, index: true },
  expiresAt: { type: Date, required: true },
  usedAt: { type: Date, default: null },
}, { timestamps: true });


resetPasswordSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);


const ResetPassword = mongoose.model("ResetPassword", resetPasswordSchema);

export default ResetPassword;
