const validate = (scheme, property = "body") => {
  return (req, res, next) => {
    const { error, value } = scheme.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        error: error.details.map((detail) => detail.message),
      });
    }

    if (property === "query") {
      for (const key in req.query) {
        delete req.query[key];
      }
      Object.assign(req.query, value);
    } else {
      req[property] = value;
    }

    next();
  }
};

export default validate;
