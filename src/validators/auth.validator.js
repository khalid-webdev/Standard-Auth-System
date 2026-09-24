import Joi from "joi";

const registerSchema = Joi.object({
  name: Joi.string().trim().required().min(2).max(100),
  email: Joi.string().email().lowercase().trim().required(),
  password: Joi.string().required().min(6),
});

const loginSchema = Joi.object({
  email: Joi.string().email().lowercase().trim(),
  password: Joi.string().required(),
});

export {
  registerSchema,
  loginSchema
}
