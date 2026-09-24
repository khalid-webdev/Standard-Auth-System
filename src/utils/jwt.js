import jwt from "jsonwebtoken";
import env from "../config/env.js";

const generateAccessToken = (userId) => {
  return jwt.sign(
    { id: userId },
    env.jwt.accessToken,
    { expiresIn: env.jwt.accessExpiry}
  );
};

const verifyAccessToken = (accessToken) => {
  return jwt.verify(accessToken, env.jwt.accessToken);
}


export {
  generateAccessToken,
  verifyAccessToken
};
