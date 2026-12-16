const Order = require("./order.model");
const Service = require("../service/service.model");
const Vendor = require("../vendor/vendor.model");

exports.createOrder = async (orderData, userId) => {
  const {
    customerId,
    vendorId,
    services = [],
    address,
    pickupDate,
    pickupTime,
    paymentStatus,
    orderStatus,
  } = orderData;

  const resolvedCustomerId = customerId || userId;
  if (!resolvedCustomerId) {
    throw new Error("Customer ID is required");
  }

  // Calculate totalAmount from service prices if not explicitly passed
  let calculatedTotal = Number(orderData.totalAmount) || 0;

  if (calculatedTotal === 0 && services.length > 0) {
    const serviceIds = services.map((item) => item.serviceId);
    const serviceDocs = await Service.find({ _id: { $in: serviceIds } });
    const priceMap = new Map(
      serviceDocs.map((s) => [s._id.toString(), Number(s.price) || 0])
    );

    calculatedTotal = services.reduce((sum, item) => {
      const unitPrice = priceMap.get(item.serviceId?.toString()) || 0;
      const qty = Number(item.quantity) || 1;
      return sum + unitPrice * qty;
    }, 0);
  }

  // Calculate commission and vendor earnings using vendor's commissionRate (default 20%)
  const vendor = await Vendor.findById(vendorId);
  if (!vendor) {
    throw new Error("Vendor not found");
  }

  const rate = typeof vendor.commissionRate === "number" ? vendor.commissionRate : 0.2;
  const commissionAmount = Number((calculatedTotal * rate).toFixed(2));
  const vendorAmount = Number((calculatedTotal - commissionAmount).toFixed(2));

  const order = await Order.create({
    customerId: resolvedCustomerId,
    vendorId,
    services,
    address,
    pickupDate,
    pickupTime,
    totalAmount: calculatedTotal,
    commissionAmount,
    vendorAmount,
    paymentStatus: paymentStatus || "Pending",
    orderStatus: orderStatus || "Pending",
  });

  // Update vendor's total earnings if order is already paid
  if (order.paymentStatus === "Paid" && vendorAmount > 0) {
    await Vendor.findByIdAndUpdate(vendorId, {
      $inc: { earnings: vendorAmount },
    });
  }

  return order;
};

exports.getAllOrders = async () => {
  return await Order.find()
    .populate("customerId", "name email phone")
    .populate("vendorId", "businessName city")
    .populate("services.serviceId", "name price")
    .sort({ createdAt: -1 });
};

exports.getOrderById = async (orderId) => {
  const order = await Order.findById(orderId)
    .populate("customerId", "name email phone")
    .populate("vendorId", "businessName city")
    .populate("services.serviceId", "name price");

  if (!order) {
    throw new Error("Order not found");
  }

  return order;
};

exports.updateOrderStatus = async (orderId, orderStatus) => {
  if (!orderStatus) {
    throw new Error("orderStatus is required");
  }

  const order = await Order.findByIdAndUpdate(
    orderId,
    { orderStatus },
    { new: true, runValidators: true }
  )
    .populate("customerId", "name email phone")
    .populate("vendorId", "businessName city")
    .populate("services.serviceId", "name price");

  if (!order) {
    throw new Error("Order not found");
  }

  return order;
};