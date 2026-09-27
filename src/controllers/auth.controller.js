import authService from '../services/auth.service.js';
import { revokeAllUserRefreshToken, revokeRefreshToken, rotateRefreshToken } from '../services/token.service.js';
import asyncHandler from '../utils/asyncHandler.js';
import cookieOptions from '../utils/cookieOptions.js';

const register = asyncHandler(async (req, res) => {
  const user = await authService.register(req.body);

  return res.status(201).json({
    success: true,
    message: "User successfully registered. Now login!",
    data: user,
  });

});

//* ---------------------------- login controller ---------------------------- */

const login = asyncHandler(async (req, res) => {

  const result = await authService.login(req.body);

  res.cookie("refreshToken", result.refreshToken, cookieOptions);

  delete result.refreshToken;

  return res.status(200).json({
    success: true,
    message: "User logged in successfully",
    data: result
  });
});

//* --------------------------- refresh controller --------------------------- */
const refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  const result = await rotateRefreshToken(refreshToken);

  res.cookie("refreshToken", result.refreshToken, cookieOptions);

  return res.status(200).json({
    success: true,
    message: "Access token refresh successfully",
    data: {
      accessToken: result.accessToken
    }
  });
});


//* ------------------------- // get the current user ------------------------ */
const getMe = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const user = await authService.getMe(userId);

  return res.status(200).json({
    success: true,
    message: "User retrieved successfully!",
    data: user,
  });
});


//* ---------------------------- logout controller --------------------------- */
const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (refreshToken) {
    await revokeRefreshToken(refreshToken);
  }
  res.clearCookie("refreshToken", cookieOptions);

  return res.status(200).json({
    success: true,
    message: "Logout successfull!",
  })
});


//* -------------------------- lgout all controller -------------------------- */
const logoutAll = asyncHandler(async (req, res) => {

  const userId = req.user.id;

  await revokeAllUserRefreshToken(userId);

  res.clearCookie("refreshToken", cookieOptions);
  return res.status(200).json({
    success: true,
    message: "Logout from all devices successfully!",
  });
});


//* -------------------------- change user password -------------------------- */

const changePassword = asyncHandler(async (req, res) => {

  const userId = req.user.id;
  const { currentPassword, newPassword } = req.body;

  await authService.changePassword(userId, currentPassword, newPassword);

  //clear cookie
  res.clearCookie("refreshToken", cookieOptions);
  return res.status(200).json({
    success: true,
    message: "Password has changed successfully.Please login now!",
  });
});

//* ------------------------ forgetPassword with email ----------------------- */
const forgetPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgetPassword(req.body.email);

  return res.status(200).json({
    success: true,
    message: "If an account exists with this email. a password reset link has been sent.",
  });

});

/* ----------- //? reset password after forget password link send ----------- */
const resetPassword = asyncHandler(async (req, res) => {

  await authService.resetPassword(req.body);

  return res.status(200).json({
    success: true,
    message: "Reset password successfully. Please login now!",
  });
});

export default {
  register,
  login,
  refresh,
  getMe,
  logout,
  logoutAll,
  changePassword,
  forgetPassword,
  resetPassword
}
