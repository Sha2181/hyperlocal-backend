const User = require("../user/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.registerUser = async (data) => {
  const { name, phone, password } = data;

  // check existing user
  const existing = await User.findOne({ phone });
  if (existing) throw new Error("User already exists");

  // hash password
  const hashed = await bcrypt.hash(password, 10);

  // create user
  const user = await User.create({
    name,
    phone,
    password: hashed,
  });

  return user;
};

exports.loginUser = async (phone, password) => {
  const user = await User.findOne({ phone });
  if (!user) throw new Error("User not found");

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new Error("Invalid password");

  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  return { user, token };
};