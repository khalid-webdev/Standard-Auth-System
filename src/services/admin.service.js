import User from "../models/User.js"
import ApiError from "../utils/ApiError.js";
import { revokeAllUserRefreshToken } from "./token.service.js";

const getAllUsers = async(queryParams = {}) => {
  const { search, role, isActive } = queryParams;

  const page = Math.max(1, Number(queryParams.page) || 1);
  const limit = Math.max(1, Number(queryParams.limit) || 8);

  const filter = {};

  if (search) {
    filter.$or = [
      {        name: { $regex: search, $options: "i" }      },
      {        email: { $regex: search, $options: "i" }      }
    ]
  }

  if (role) {
    filter.role = role;
  }
  if (typeof isActive !== "undefined") {
    filter.isActive = isActive;
  }
  const skip = (page - 1) * limit;


  const users = await User.find(filter).select("-password -__v -updatedAt").skip(skip).limit(limit).lean();

  const totalUsers = await User.countDocuments(filter);

  const totalPages = Math.ceil(totalUsers / limit)


  return {
    users,
    pagination: {
      page,
      limit,
      totalPages,
      totalUsers,
      hasNexPage: page < totalPages,
      hasPreviousPage: page > 1
    }
  };

}

//* -----------------------------? get user by id ----------------------------- */

const getUserById = async (userId) => {
  const user = await User.findById(userId).select("-password");
  if (!user) {
    throw new ApiError(404, "User not found!");
  }

  return { user: user.toJSON() }

};


//* ------------------------ delete user by params Id ------------------------ */

const deleteUser = async (userId, requesterId) => {
  if (userId.toString() === requesterId.toString()) {
    throw new ApiError(400, "You can't delete your own account!");
  }
  const user = await User.findById(userId).select("-password");

  if (!user) {
    throw new ApiError(404, "User not found!");
  }

  await revokeAllUserRefreshToken(userId);

  await user.deleteOne();

  return { id: user._id };

}

//* ---------------------------- updateUser by id ---------------------------- */

const updateUser = async (userId, updateData) => {
  const user = await User.findById(userId).select("-password");

  if (!user) {
    throw new ApiError(404, "User not found!");
  }

  //check email is already has a user
  if (updateData && updateData.email !== user.email) {
    const existing = await User.findOne({ email: updateData.email, _id: { $ne: userId } });

    if (existing) {
      throw new ApiError(409, "Email already in use");
    }
  }
  if (updateData.name !== undefined) {
    user.name = updateData.name
  }
  if (updateData.email !== undefined) {
    user.email = updateData.email
  }
  if (updateData.role !== undefined) {
    user.role = updateData.role
  }
  if (updateData.isActive !== undefined) {
    user.isActive = updateData.isActive
  }

  await user.save();

  return {user:user.toJSON()}

};

/* ----------------------- update user status service ----------------------- */
const updateUserStatus = async (userId,isActive,requesterId) => {
  if (userId.toString() === requesterId.toString()) {
    throw new ApiError(400, "You can't change your own account status!");
  };
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found!");
  }

  if (user.isActive === isActive) {
    throw new ApiError(400, `User is already ${isActive ? 'active' : 'inactive'}`);
  }

  user.isActive = isActive;
  await user.save();

  if (!user.isActive) {
    await revokeAllUserRefreshToken(user._id);
  }
  return { user: user.toJSON() };
}


export default {
  getAllUsers,
  getUserById,
  deleteUser,
  updateUser,
  updateUserStatus,
}
