require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../modules/user/user.model");

async function seedAdmin() {
  await mongoose.connect(process.env.MONGO_URI);

  const email = process.env.ADMIN_EMAIL || "admin@laundry.com";
  const phone = process.env.ADMIN_PHONE || "9999999999";
  const password = process.env.ADMIN_PASSWORD || "ChangeMe123!";

  const existing = await User.findOne({ $or: [{ email }, { phone }] });
  if (existing) {
    console.log("Admin already exists:", existing.email || existing.phone);
    process.exit(0);
  }

  const hashed = await bcrypt.hash(password, 10);
  await User.create({
    name: "Super Admin",
    email: email.toLowerCase(),
    phone,
    password: hashed,
    role: "admin",
  });

  console.log("Admin created successfully:", email);
  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error(err);
  process.exit(1);
});