import env from "../config/env.js";
import ResetPassword from "../models/ResetPassword.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { generateAccessToken } from "../utils/jwt.js";
import {comparePassword, hashPassword} from "../utils/password.js";
import { generateResetPasswordToken, hashResetPasswordToken } from "../utils/resetPasswordToken.js";
import { createBothTokens, revokeAllUserRefreshToken } from "./token.service.js";


const register = async ({ name, email, password }) => {
  const normalizeEmail = email.trim().toLowerCase();

  const existing = await User.findOne({ email: normalizeEmail });

  if (existing) {
    throw new ApiError(400, "An account is already register with this email");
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


/* ------------------------------user login service ----------------------------- */

const login = async ({ email, password }) => {

  const normalizeEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizeEmail }).select("+password");

  if (!user) {
    throw new ApiError(400, "Invalid email or password!");
  }

  const isMatch = await comparePassword(password, user.password);

  if (!isMatch) {
    throw new ApiError(400, "Invalid email or password!");
  }


  const {accessToken,refreshToken} =await createBothTokens(user._id.toString())


  return {
    user: user.toJSON(),
    accessToken,
    refreshToken
  };

}

// get the currently logged in person profile
const getMe = async (userId) => {
  const user = await User.findById(userId).select("-password");

  if (!user) {
    throw new ApiError(404, "User not found!");
  }

  return { user: user.toJSON() }
};




//? change password

const changePassword = async(userId,currentPassword,newPassword) => {
  const user = await User.findById(userId).select("+password");

  if (!user) {
    throw new ApiError(404, "User not found!");
  }

  const isMatch = await comparePassword(currentPassword, user.password);

  if (!isMatch) {
    throw new ApiError(401, "Current password is incorrect.");
  };

  const hashNewPassword = await hashPassword(newPassword);

  user.password = hashNewPassword;
  await user.save();
  await revokeAllUserRefreshToken(userId);

  return {
    user: user.toJSON()
  }
}

//? resetPassword this will be global api

const forgetPassword = async (email) => {
  const user = await User.findOne({email});

  if (!user) {

    return;
  }

  // delete old model data

  await ResetPassword.deleteMany({ user: user._id });

  const resetToken = generateResetPasswordToken();

  const hashResetToken = hashResetPasswordToken(resetToken);

  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

 await ResetPassword.create({
    user: user._id,
    hashResetToken,
    expiresAt
  });

  const resetUrl = `${env.clientUri}/api/v1/reset-password?token=${resetToken}`

  /*
   * Temporary development output.
   *
   * Later this will be replaced
   * with an email sending service. like sendGrid/ smtp or else
   */
  console.log("Password reset url",resetUrl);

}

export default {
  register,
  login,
  getMe,
  changePassword,
  forgetPassword
};
