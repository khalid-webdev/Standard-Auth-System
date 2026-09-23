import authService from '../services/auth.service.js';
import asyncHandler from '../utils/asyncHandler.js';

const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);

  return res.status(201).json({
    success: true,
    message: "User successfully registered. Now login!",
    data: result,
  });


});

export default {
  register
}
