import Joi from "joi";

const registerSchema = Joi.object({
  name: Joi.string().trim().required().min(2).max(100),
  email: Joi.string().email().lowercase().trim().required(),
  password: Joi.string().required().min(6).max(100),
});

const loginSchema = Joi.object({
  email: Joi.string().email().lowercase().trim().required(),
  password: Joi.string().required(),
});


/* ---------------- password related schema after logout all ---------------- */
const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).max(100).required()
});


const forgetPasswordSchema = Joi.object({
  email: Joi.string().email().required().trim().lowercase()
});

const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  newPassword: Joi.string().required().min(6).max(100)
});

export {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  forgetPasswordSchema,
  resetPasswordSchema
}
