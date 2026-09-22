import env from "./config/env.js";
import mongoose from "mongoose";
import app from "./index.js";
import connectDb from "./config/db.js";


const startServer = async () => {
  await connectDb();
  app.listen(env.port, () => {
    console.log(`Server is running in ${env.nodeEnv} mode on port:${env.port}`);
  });
};

startServer();
