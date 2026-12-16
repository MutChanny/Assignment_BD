const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Not Found - ${req.originalUrl}`));
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || "Internal Server Error";

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path} format`;
  } else if (err.code === 11000) {
    if (err.keyPattern && err.keyPattern.name) {
      statusCode = 429;
      message = "Category name already exists";
    } else {
      statusCode = 409;
      message = "A user with this email or username already exists";
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    details: null,
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
};

export { notFound, errorHandler };
