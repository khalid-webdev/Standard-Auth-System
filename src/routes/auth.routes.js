import express from "express";
import validate from '../middlewares/validate.js';
import { registerSchema } from "../validators/auth.validator.js";
import authController from "../controllers/auth.controller.js";


const router = express.Router();


router.post("/register", validate(registerSchema), authController.register);



export default router;
