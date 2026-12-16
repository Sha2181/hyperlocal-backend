const Service = require("./service.model");
const Vendor = require("../vendor/vendor.model");

exports.createService = async (data, loggedInUserId) => {
  let resolvedVendorId = data.vendorId;

  // If vendorId wasn't passed explicitly (e.g., vendor self-serve), look up by userId
  if (!resolvedVendorId && loggedInUserId) {
    const vendor = await Vendor.findOne({ userId: loggedInUserId });
    if (vendor) {
      resolvedVendorId = vendor._id;
    }
  }

  if (!resolvedVendorId) {
    throw new Error("Vendor is required to create a service");
  }

  const service = await Service.create({
    vendorId: resolvedVendorId,
    name: data.name,
    price: Number(data.price),
    duration: Number(data.duration),
  });

  return await Service.findById(service._id).populate(
    "vendorId",
    "businessName"
  );
};

exports.getServices = async () => {
  return await Service.find()
    .populate("vendorId", "businessName")
    .sort({ createdAt: -1 });
};

exports.updateService = async (id, data) => {
  const updateFields = {};
  if (data.vendorId) updateFields.vendorId = data.vendorId;
  if (data.name !== undefined) updateFields.name = data.name;
  if (data.price !== undefined) updateFields.price = Number(data.price);
  if (data.duration !== undefined) updateFields.duration = Number(data.duration);

  const service = await Service.findByIdAndUpdate(id, updateFields, {
    new: true,
    runValidators: true,
  }).populate("vendorId", "businessName");

  if (!service) throw new Error("Service not found");
  return service;
};

exports.deleteService = async (id) => {
  const service = await Service.findByIdAndDelete(id);
  if (!service) throw new Error("Service not found");
  return service;
};