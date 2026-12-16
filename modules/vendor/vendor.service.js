const Vendor = require("./vendor.model");
const User = require("../user/user.model");
const bcrypt = require("bcryptjs");

exports.createVendor = async (data, loggedInUserId) => {
  const {
    userId,
    ownerName,
    ownerEmail,
    ownerPhone,
    ownerPassword,
    businessName,
    city,
    commissionRate,
    isVerified,
  } = data;

  let resolvedUserId = userId || loggedInUserId;

  // If admin provides new owner details in the dashboard form, create a Vendor User account automatically
  if (ownerEmail && ownerName) {
    let existingUser = await User.findOne({ email: ownerEmail });
    if (!existingUser) {
      const hashedPassword = await bcrypt.hash(ownerPassword || "Vendor@123", 10);
      existingUser = await User.create({
        name: ownerName,
        email: ownerEmail,
        phone: ownerPhone || "",
        password: hashedPassword,
        role: "vendor",
      });
    }
    resolvedUserId = existingUser._id;
  }

  const vendor = await Vendor.create({
    userId: resolvedUserId,
    businessName,
    city,
    commissionRate:
      commissionRate !== undefined ? Number(commissionRate) : 0.2,
    isVerified: Boolean(isVerified),
  });

  return await Vendor.findById(vendor._id).populate(
    "userId",
    "name email phone"
  );
};

exports.getVendors = async () => {
  return await Vendor.find()
    .populate("userId", "name email phone")
    .sort({ createdAt: -1 });
};

exports.updateVendor = async (id, data) => {
  const updateFields = {};
  if (data.businessName !== undefined) updateFields.businessName = data.businessName;
  if (data.city !== undefined) updateFields.city = data.city;
  if (data.commissionRate !== undefined) {
    updateFields.commissionRate = Number(data.commissionRate);
  }
  if (data.isVerified !== undefined) {
    updateFields.isVerified = Boolean(data.isVerified);
  }

  const vendor = await Vendor.findByIdAndUpdate(id, updateFields, {
    new: true,
    runValidators: true,
  }).populate("userId", "name email phone");

  if (!vendor) throw new Error("Vendor not found");
  return vendor;
};

exports.deleteVendor = async (id) => {
  const vendor = await Vendor.findByIdAndDelete(id);
  if (!vendor) throw new Error("Vendor not found");
  return vendor;
};