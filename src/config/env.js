import dotenv from "dotenv";
dotenv.config({ quiet: true });

const requiredVariables = ["PORT", "ATLAS_MONGO", "JWT_ACCESS_SECRET", "JWT_ACCESS_EXPIRY"];

requiredVariables.forEach((key) => {
  if (!process.env[key]) {
    throw new Error(`Missing requried enviroment variable ${key}`);
  }
});

const env = {
  nodeEnv:process.env.NODE_ENV,
  clientUri:process.env.CLIENT_URI || "http://localhost:3000",
  mongoUri:process.env.ATLAS_MONGO,
  port: process.env.PORT || 5000,
  jwt: {
    accessToken: process.env.JWT_ACCESS_SECRET,
    accessExpiry: process.env.JWT_ACCESS_EXPIRY,
  },
  refreshTokenExpiresDays:process.env.REFRESH_TOKEN_EXPIRES_DAYS
}

export default env;
