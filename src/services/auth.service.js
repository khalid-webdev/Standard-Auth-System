import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import {hashPassword} from "../utils/password.js";


const register = async ({ name, email, password }) => {
  const normalizeEmail = email.trim().toLowerCase();

  const existing = await User.findOne({ email: normalizeEmail });

  if (existing) {
    throw new ApiError(400, "An account already register with this email");
  }

  const hashedPassword = await hashPassword(password);

  const newUser = new User({
    name,
    email: normalizeEmail,
    password: hashedPassword
  });

  await newUser.save();

  return { user: newUser.toJSON() }
};

export default {
  register
}
