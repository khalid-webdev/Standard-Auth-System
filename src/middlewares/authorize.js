import ApiError from "../utils/ApiError.js"

const authorize = (...allowRoles) => {
  return (req, res, next) => {
    if(!allowRoles.includes(req.user.role)){
      throw new ApiError(403, "Access denied.You don't have permission to perform this action!");
    };
    next()
  }
}

export default authorize;
