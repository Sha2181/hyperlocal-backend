const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");
const User = require("./modules/user/user.model");

const app = express();

// Trust Render's reverse proxy so rate limiting uses the real client IP
app.set("trust proxy", 1);

// Connect DB
connectDB();

// Security Middlewares
app.use(helmet());

app.use(
  cors({
    origin: [
      "https://admin-dashboard-coral-eta.vercel.app",
      "https://customer-app-bice-three.vercel.app",
      "https://venderapp.vercel.app",
      "http://localhost:3000",
      "http://localhost:5173",
    ],
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));

// Rate limit auth endpoints against brute-force attempts
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // max 20 requests per IP per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many auth attempts. Please try again later." },
});

// Routes
app.use("/api/auth", authLimiter, require("./modules/auth/auth.routes"));
app.use("/api/vendors", require("./modules/vendor/vendor.routes"));
app.use("/api/services", require("./modules/service/service.routes"));
app.use("/api/orders", require("./modules/order/order.routes"));
app.use("/api/categories", require("./modules/category/category.routes"));
app.use("/api/dashboard", require("./modules/dashboard/dashboard.routes"));
app.use("/api/payments", require("./modules/payment/payment.routes"));
app.use("/api/cities", require("./modules/city/city.routes"));
app.use("/api/reports", require("./modules/report/report.routes"));

// Get all registered customers (excludes passwords)
app.get("/api/customers", async (req, res) => {
  try {
    const customers = await User.find({
      role: { $in: ["customer", "user"] },
    })
      .select("-password")
      .sort({ createdAt: -1 });

    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch customers", error: err.message });
  }
});

// Delete a customer by ID
app.delete("/api/customers/:id", async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Customer not found" });
    }
    res.json({ message: "Customer deleted successfully", id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete customer", error: err.message });
  }
});

// Root health check
app.get("/", (req, res) => {
  res.json({ status: "OK", message: "Hyperlocal Laundry API is running" });
});

module.exports = app;