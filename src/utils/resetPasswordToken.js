import crypto from "crypto";


const generateResetPasswordToken = () => {
  return crypto.randomBytes(64).toString("hex");
}

const hashResetPasswordToken = (resetPasswordToken) => {
  return crypto.createHash("sha256").update(resetPasswordToken).digest("hex");
}

export {
  generateResetPasswordToken,
  hashResetPasswordToken
}
