import ApiError from "../utils/ApiError.js";
import User from "../models/User.js";
import { verifyAccessToken } from "../utils/jwt.js";


const auth = async(req,res,next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new ApiError(401, "No Token! Auth token is required!");
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    throw new ApiError(401, "Invalid authorizaion format! ");
  }
  let decode;
  try {
    decode = verifyAccessToken(token);
  } catch (error) {
    throw new ApiError(403,"Invalid or expired authentication token")
  }
  const user = await User.findById(decode.id).select("role isActive");
  if (!user) {
    throw new ApiError(404, "Account not found");
  }

  if (!user.isActive) {
    throw new ApiError(403,"Your account is inactive")
  }
  req.user = {
    id: decode.id,
    role: user.role
  };
  return next();
}


export default auth;
