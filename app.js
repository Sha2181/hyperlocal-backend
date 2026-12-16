const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// Connect DB
connectDB();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", require("./modules/auth/auth.routes"));
app.use("/api/vendors", require("./modules/vendor/vendor.routes"));
app.use("/api/services", require("./modules/service/service.routes"));
app.use("/api/orders", require("./modules/order/order.routes"));
app.use("/api/categories", require("./modules/category/category.routes"));
app.use("/api/dashboard", require("./modules/dashboard/dashboard.routes"));
app.use("/api/payments", require("./modules/payment/payment.routes"));
app.use("/api/cities", require("./modules/city/city.routes"));
app.use("/api/reports", require("./modules/report/report.routes"));

module.exports = app;