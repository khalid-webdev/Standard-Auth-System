import express from "express";
import adminController from "../controllers/admin.controller.js";
import auth from "../middlewares/auth.js";
import authorize from "../middlewares/authorize.js";
import validate from "../middlewares/validate.js";
import { getUsersParamsSchema, updateAdminSchema, updateUserStatusSchema } from "../validators/admin.validator.js";


const router = express.Router();

router.use(auth,authorize("admin"));

router.get("/", validate(getUsersParamsSchema,"query"),adminController.getAllUsers);
router.get("/:id",adminController.getUserById)
router.delete("/:id", adminController.deleteUser);

router.patch("/update/:id", validate(updateAdminSchema), adminController.updateUser);
router.patch("/status/:id", validate(updateUserStatusSchema), adminController.updateUserStatus);

export default router;
