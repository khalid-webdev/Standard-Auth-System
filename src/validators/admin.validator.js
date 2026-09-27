import Joi from "joi";

const updateAdminSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100),
  email: Joi.string().email().lowercase().trim(),
  role: Joi.string().valid("user", "admin"),
  isActive: Joi.boolean()
}).min(1);

const updateUserStatusSchema = Joi.object({
  isActive: Joi.boolean().required(),
});


const getUsersParamsSchema = Joi.object({
  page: Joi.number().min(1).integer().default(1),
  limit: Joi.number().max(100).integer().default(8),
  search: Joi.string().trim().max(100).allow(""),
  role: Joi.string().valid("user", "admin"),
  isActive: Joi.boolean()
});

export {
  updateAdminSchema,
  updateUserStatusSchema,
  getUsersParamsSchema
}
