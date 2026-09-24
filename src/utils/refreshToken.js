import crypto from "crypto";

const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString("hex");
}

const generateFamilyId = () => {
  return crypto.randomBytes(32).toString("hex");
}

const hashRefreshToken = (refreshToken) => {
  return crypto.createHash("sha256").update(refreshToken).digest("hex");
}

export {
  generateRefreshToken,
  generateFamilyId,
  hashRefreshToken
};
