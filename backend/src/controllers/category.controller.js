import Category from "../models/Category.js";
import { escapeRegex, parsePositiveInt } from "../utils/queryHelpers.js";

const findDuplicateCategory = (trimmedName, excludeId) => {
  const query = {
    name: { $regex: `^${escapeRegex(trimmedName)}$`, $options: "i" },
  };
  if (excludeId) {
    query._id = { $ne: excludeId };
  }
  return Category.findOne(query);
};

const getCategories = async (req, res, next) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const page = parsePositiveInt(req.query.page, 1);
    const limit = parsePositiveInt(req.query.limit, 10, 100);
    const skip = (page - 1) * limit;

    const filter = search
      ? { name: { $regex: escapeRegex(search), $options: "i" } }
      : {};

    const [categories, total] = await Promise.all([
      Category.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Category.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getCategoryById = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404);
      throw new Error("Category not found");
    }

    res.status(200).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, note } = req.body;
    const trimmedName = typeof name === "string" ? name.trim() : "";

    if (!trimmedName) {
      res.status(400);
      throw new Error("Category name is required");
    }

    if (note !== undefined && note !== null && typeof note !== "string") {
      res.status(400);
      throw new Error("Category note must be a string");
    }

    const existingCategory = await findDuplicateCategory(trimmedName);
    if (existingCategory) {
      res.status(429);
      throw new Error("Category name already exists");
    }

    const category = await Category.create({
      name: trimmedName,
      ...(note !== undefined && { note: note ? note.trim() : "" }),
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { name, note } = req.body;
    const category = await Category.findById(req.params.id);

    if (!category) {
      res.status(404);
      throw new Error("Category not found");
    }

    if (name !== undefined) {
      const trimmedName = typeof name === "string" ? name.trim() : "";
      if (!trimmedName) {
        res.status(400);
        throw new Error("Category name cannot be empty");
      }

      const duplicate = await findDuplicateCategory(trimmedName, category._id);
      if (duplicate) {
        res.status(429);
        throw new Error("Category name already exists");
      }

      category.name = trimmedName;
    }

    if (note !== undefined) {
      if (note !== null && typeof note !== "string") {
        res.status(400);
        throw new Error("Category note must be a string");
      }
      category.note = note ? note.trim() : "";
    }

    const updated = await category.save();
    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404);
      throw new Error("Category not found");
    }

    await category.deleteOne();
    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
