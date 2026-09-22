import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import cors from "cors";
import env from "./config/env.js";


const app = express();

app.use(helmet());
if (env.nodeEnv === "development");
app.use(cors({
  // origin:
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

//routes
app.get("/api/v1/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Api is running!"
  });
});



//middleware



export default app;
