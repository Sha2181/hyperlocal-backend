const Vendor = require("./vendor.model");

exports.createVendor = async (data, userId) => {
  const vendor = await Vendor.create({
    ...data,
    userId,
  });

  return vendor;
};

exports.getVendors = async () => {
  return await Vendor.find().populate("userId", "name phone");
};