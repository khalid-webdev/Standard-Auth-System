import env from "../config/env.js";

const cookieOptions = {
  httpOnly: true,
  secure: env.nodeEnv === "production",
  sameSite: "lax",
  maxAge: env.refreshTokenExpiresDays * 24 * 60 * 60 * 1000
}

export default cookieOptions;
