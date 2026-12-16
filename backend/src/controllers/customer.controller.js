import Customer from "../models/Customer.js";
import {
  escapeRegex,
  parsePositiveInt,
  normalizeOptionalField,
  buildPagination,
} from "../utils/queryHelpers.js";

const OPTIONAL_FIELDS = ["phone", "email", "address", "note"];

const getCustomers = async (req, res, next) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const page = parsePositiveInt(req.query.page, 1);
    const limit = parsePositiveInt(req.query.limit, 10, 100);
    const skip = (page - 1) * limit;

    const regex = search ? { $regex: escapeRegex(search), $options: "i" } : null;
    const filter = regex ? { $or: [{ name: regex }, { phone: regex }] } : {};

    const [customers, total] = await Promise.all([
      Customer.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Customer.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: customers.length,
      data: customers,
      pagination: buildPagination(total, page, limit),
    });
  } catch (error) {
    next(error);
  }
};

const getCustomerById = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      res.status(404);
      throw new Error("Customer not found");
    }

    res.status(200).json({ success: true, data: customer });
  } catch (error) {
    next(error);
  }
};

const createCustomer = async (req, res, next) => {
  try {
    const trimmedName = typeof req.body.name === "string" ? req.body.name.trim() : "";
    if (!trimmedName) {
      res.status(400);
      throw new Error("Customer name is required");
    }

    const payload = { name: trimmedName };
    for (const field of OPTIONAL_FIELDS) {
      if (req.body[field] !== undefined) {
        payload[field] = normalizeOptionalField(req.body[field], field, res);
      }
    }

    const customer = await Customer.create(payload);
    res.status(201).json({
      success: true,
      message: "Customer created successfully",
      data: customer,
    });
  } catch (error) {
    next(error);
  }
};

const updateCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      res.status(404);
      throw new Error("Customer not found");
    }

    if (req.body.name !== undefined) {
      const trimmedName = typeof req.body.name === "string" ? req.body.name.trim() : "";
      if (!trimmedName) {
        res.status(400);
        throw new Error("Customer name cannot be empty");
      }
      customer.name = trimmedName;
    }

    for (const field of OPTIONAL_FIELDS) {
      if (req.body[field] !== undefined) {
        customer[field] = normalizeOptionalField(req.body[field], field, res);
      }
    }

    const updated = await customer.save();
    res.status(200).json({
      success: true,
      message: "Customer updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

const deleteCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      res.status(404);
      throw new Error("Customer not found");
    }

    await customer.deleteOne();
    res.status(200).json({
      success: true,
      message: "Customer deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};
