
import adminService from "../services/admin.service.js"
import asyncHandler from "../utils/asyncHandler.js"

const getAllUsers = asyncHandler(async (req, res) => {
  const result = await adminService.getAllUsers(req.query);

  return res.status(200).json({
    success: true,
    message: result.users.length ? "Users retrieved successfully!" : "No User found!",
    data: result.users,
    pagination:result.pagination
  });

});


const getUserById = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  const user = await adminService.getUserById(userId);
  return res.status(200).json({
    success: true,
    message: "User retrieved successfully!",
    data: user,
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  const requesterId = req.user.id;

  await adminService.deleteUser(userId, requesterId);

  return res.status(200).json({
    success: true,
    message: "User deleted successfully",
  });
})

/* ------------------------------- update user ------------------------------ */
const updateUser = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  const user = await adminService.updateUser(userId, req.body);

  return res.status(200).json({
    success: true,
    message: "User updated successfully!",
    data:user
  });
 })

const updateUserStatus = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  const { isActive } = req.body;
  const requesterId = req.user.id;

  const result = await adminService.updateUserStatus(userId, isActive, requesterId);

  return res.status(200).json({
  success:true,
  message: result.user.isActive ? "User activated successfully":"User deactivated successfully!",
  data:result,
  })

});
export default {
  getAllUsers,
  getUserById,
  deleteUser,
  updateUser,
  updateUserStatus
}
