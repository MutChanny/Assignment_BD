import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

const buildAuthPayload = (user) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  role: user.role,
  token: generateToken(user._id),
});

const signup = async (req, res, next) => {
  try {
    const { username, email, password, role } = req.body;

    if (!username || !email || !password) {
      res.status(400);
      throw new Error("Username, email and password are required");
    }

    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username }],
    });

    if (existingUser) {
      res.status(409);
      throw new Error("A user with this email or username already exists");
    }

    const user = await User.create({ username, email, password, role });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: buildAuthPayload(user),
    });
  } catch (error) {
    next(error);
  }
};

const signin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error("Email and password are required");
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      res.status(401);
      throw new Error("Invalid email or password");
    }

    res.status(200).json({
      success: true,
      message: "Signed in successfully",
      data: buildAuthPayload(user),
    });
  } catch (error) {
    next(error);
  }
};

const signout = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Signed out successfully",
  });
};

export { signup, signin, signout };
