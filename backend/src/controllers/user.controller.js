import User from "../models/User.js";

const sanitizeUser = (user) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const canCreateRole = (actorRole, targetRole) => {
  if (actorRole === "admin") return true;
  if (actorRole === "manager") return targetRole === "cashier";
  return false;
};

const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

const createUser = async (req, res, next) => {
  try {
    const { username, email, password, role = "cashier" } = req.body;

    if (!username || !email || !password) {
      res.status(400);
      throw new Error("Username, email and password are required");
    }

    if (!["admin", "manager", "cashier"].includes(role)) {
      res.status(400);
      throw new Error("Role must be one of: admin, manager, cashier");
    }

    if (!canCreateRole(req.user.role, role)) {
      res.status(403);
      throw new Error(`Role '${req.user.role}' is not allowed to create a '${role}' user`);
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
      message: "User created successfully",
      data: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { username, email, password, role } = req.body;
    const user = await User.findById(req.params.id).select("+password");

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    if (role !== undefined) {
      if (!["admin", "manager", "cashier"].includes(role)) {
        res.status(400);
        throw new Error("Role must be one of: admin, manager, cashier");
      }
      if (!canCreateRole(req.user.role, role) && role !== user.role) {
        // admin can assign any role; manager limited; cashier blocked by route
        res.status(403);
        throw new Error(`Role '${req.user.role}' is not allowed to assign role '${role}'`);
      }
      user.role = role;
    }

    if (email !== undefined) {
      const normalizedEmail = email.toLowerCase();
      const emailOwner = await User.findOne({ email: normalizedEmail, _id: { $ne: user._id } });
      if (emailOwner) {
        res.status(409);
        throw new Error("Email is already in use");
      }
      user.email = normalizedEmail;
    }

    if (username !== undefined) {
      const usernameOwner = await User.findOne({ username, _id: { $ne: user._id } });
      if (usernameOwner) {
        res.status(409);
        throw new Error("Username is already in use");
      }
      user.username = username;
    }

    if (password !== undefined) {
      if (!password || password.length < 6) {
        res.status(400);
        throw new Error("Password must be at least 6 characters");
      }
      user.password = password;
    }

    const updated = await user.save();
    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: sanitizeUser(updated),
    });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    if (req.user._id.toString() === user._id.toString()) {
      res.status(400);
      throw new Error("You cannot delete your own account");
    }

    await user.deleteOne();
    res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    next(error);
  }
};

export { getUsers, getUserById, createUser, updateUser, deleteUser };
