const Order = require("./order.model");

exports.createOrder = async (data, customerId) => {
  return await Order.create({
    ...data,
    customerId,
  });
};

exports.getAllOrders = async () => {
  return await Order.find()
    .populate("customerId")
    .populate("vendorId")
    .populate("services.serviceId");
};

exports.getOrderById = async (id) => {
  return await Order.findById(id)
    .populate("customerId")
    .populate("vendorId")
    .populate("services.serviceId");
};