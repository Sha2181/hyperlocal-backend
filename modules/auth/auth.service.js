const User = require("../user/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.registerUser = async (data) => {
  const { name, email, phone, password } = data;

  const normalizedEmail = email ? email.toLowerCase().trim() : null;
  const query = normalizedEmail
    ? { $or: [{ phone }, { email: normalizedEmail }] }
    : { phone };

  const existing = await User.findOne(query);
  if (existing) throw new Error("User already exists");

  const hashed = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    ...(normalizedEmail && { email: normalizedEmail }),
    phone,
    password: hashed,
    role: "customer", // Never trust role from public registration
  });

  const userObj = user.toObject();
  delete userObj.password;
  return userObj;
};

exports.loginUser = async ({ email, phone, password }) => {
  const query = email
    ? { email: email.toLowerCase().trim() }
    : { phone };

  const user = await User.findOne(query);
  if (!user) throw new Error("User not found");

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new Error("Invalid password");

  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  const userObj = user.toObject();
  delete userObj.password;
  return { user: userObj, token };
};