import express from "express";
import validate from '../middlewares/validate.js';
import { loginSchema, registerSchema } from "../validators/auth.validator.js";
import authController from "../controllers/auth.controller.js";
import auth from "../middlewares/auth.js";


const router = express.Router();


router.post("/register", validate(registerSchema), authController.register);
router.post("/login", validate(loginSchema), authController.login);
router.post("/refresh", authController.refresh);

router.get("/me", auth, authController.getMe);

router.post("/logout", authController.logout);
router.post("/logout-all", auth, authController.logoutAll);


export default router;
