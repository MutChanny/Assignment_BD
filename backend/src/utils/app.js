import express from "express";
import healthRoutes from "../routes/health.routes.js";
import authRoutes from "../routes/auth.routes.js";
import userRoutes from "../routes/user.routes.js";
import { notFound, errorHandler } from "../middlewares/errorMiddleware.js";
import categoryRoutes from "../routes/category.routes.js";
import customerRoutes from "../routes/customer.routes.js";
import supplierRoutes from "../routes/supplier.routes.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/suppliers", supplierRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
