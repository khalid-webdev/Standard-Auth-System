import express from "express";
import validate from '../middlewares/validate.js';
import { changePasswordSchema, forgetPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from "../validators/auth.validator.js";
import authController from "../controllers/auth.controller.js";
import auth from "../middlewares/auth.js";


const router = express.Router();


router.post("/register", validate(registerSchema), authController.register);
router.post("/login", validate(loginSchema), authController.login);
router.post("/refresh", authController.refresh);

router.get("/me", auth, authController.getMe);

router.post("/logout", auth,authController.logout);
router.post("/logout-all", auth, authController.logoutAll);


//* ----------------------------- password related routes ---------------------------- */
 router.post("/change-password",validate(changePasswordSchema),auth,authController.changePassword);
router.post("/forget-password", validate(forgetPasswordSchema), authController.forgetPassword);
router.post("/reset-password", validate(resetPasswordSchema), authController.resetPassword);




export default router;
