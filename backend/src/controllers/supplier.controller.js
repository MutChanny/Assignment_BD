import Supplier from "../models/Supplier.js";
import {
  escapeRegex,
  parsePositiveInt,
  normalizeOptionalField,
  buildPagination,
} from "../utils/queryHelpers.js";

const OPTIONAL_FIELDS = ["name", "phone", "note"];

const getSuppliers = async (req, res, next) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const page = parsePositiveInt(req.query.page, 1);
    const limit = parsePositiveInt(req.query.limit, 10, 100);
    const skip = (page - 1) * limit;

    const regex = search ? { $regex: escapeRegex(search), $options: "i" } : null;
    const filter = regex
      ? { $or: [{ businessName: regex }, { name: regex }, { phone: regex }] }
      : {};

    const [suppliers, total] = await Promise.all([
      Supplier.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Supplier.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: suppliers.length,
      data: suppliers,
      pagination: buildPagination(total, page, limit),
    });
  } catch (error) {
    next(error);
  }
};

const getSupplierById = async (req, res, next) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) {
      res.status(404);
      throw new Error("Supplier not found");
    }

    res.status(200).json({ success: true, data: supplier });
  } catch (error) {
    next(error);
  }
};

const createSupplier = async (req, res, next) => {
  try {
    const trimmedBusinessName =
      typeof req.body.businessName === "string" ? req.body.businessName.trim() : "";
    if (!trimmedBusinessName) {
      res.status(400);
      throw new Error("Business name is required");
    }

    const payload = { businessName: trimmedBusinessName };
    for (const field of OPTIONAL_FIELDS) {
      if (req.body[field] !== undefined) {
        payload[field] = normalizeOptionalField(req.body[field], `Supplier ${field}`, res);
      }
    }

    const supplier = await Supplier.create(payload);
    res.status(201).json({
      success: true,
      message: "Supplier created successfully",
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
};

const updateSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) {
      res.status(404);
      throw new Error("Supplier not found");
    }

    if (req.body.businessName !== undefined) {
      const trimmedBusinessName =
        typeof req.body.businessName === "string" ? req.body.businessName.trim() : "";
      if (!trimmedBusinessName) {
        res.status(400);
        throw new Error("Business name cannot be empty");
      }
      supplier.businessName = trimmedBusinessName;
    }

    for (const field of OPTIONAL_FIELDS) {
      if (req.body[field] !== undefined) {
        supplier[field] = normalizeOptionalField(req.body[field], `Supplier ${field}`, res);
      }
    }

    const updated = await supplier.save();
    res.status(200).json({
      success: true,
      message: "Supplier updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

const deleteSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) {
      res.status(404);
      throw new Error("Supplier not found");
    }

    await supplier.deleteOne();
    res.status(200).json({
      success: true,
      message: "Supplier deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export {
  getSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier,
};
