
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, minLengh: 2, max: 50, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true },
  password: { type: String, required: true, minLengh: 6 ,select:false},
  role: { type: String, enum: ["user", "admin"], default: "user" },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });


userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  delete obj.updatedAt;
  return obj;
};

const User = mongoose.model("User", userSchema);

export default User;
