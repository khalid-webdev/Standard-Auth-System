import rateLimit from "express-rate-limit";

/* ------------------------------ login limiter ----------------------------- */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 100,
  limit: 10,
  message: {
    success: false,
    message: "Too many attempts.Please try again later!"
  },
  standardHeaders: true, // this will return standard rate limit info to headers
  legacyHeaders: false
});

/* -------------------------- refresh limiter start ------------------------- */
const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 100,
  limit: 30,
  message: {
    success: false,
    message: "Too many attempts.Please try again later!"
  },
  standardHeaders: true, // this will return standard rate limit info to headers
  legacyHeaders: false
});

/* -------------------------- forget password limit ------------------------- */
const forgetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 100,
  limit: 5,
  message: {
    success: false,
    message: "Too many attempts.Please try again later!"
  },
  standardHeaders: true, // this will return standard rate limit info to headers
  legacyHeaders: false
});


/* --------------------- reset Password Limiter starting -------------------- */
const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 100,
  limit: 10,
  message: {
    success: false,
    message: "Too many attempts.Please try again later!"
  },
  standardHeaders: true, // this will return standard rate limit info to headers
  legacyHeaders: false
});

export {
  loginLimiter,
  refreshLimiter,
  forgetPasswordLimiter,
  resetPasswordLimiter
};
