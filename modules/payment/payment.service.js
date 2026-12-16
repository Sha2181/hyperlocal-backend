const crypto = require("crypto");
const Payment = require("./payment.model");
const Order = require("../order/order.model");
const Vendor = require("../vendor/vendor.model");

// Create a payment record (supports Razorpay order ID or manual/COD fallback)
exports.createPayment = async ({ orderId, amount, currency = "INR", razorpayOrderId }) => {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new Error("Order not found");
  }

  const finalAmount = Number(amount) || order.totalAmount;
  const generatedRzpOrderId =
    razorpayOrderId || `order_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

  const payment = await Payment.create({
    orderId,
    razorpayOrderId: generatedRzpOrderId,
    amount: finalAmount,
    currency,
    status: "Pending",
  });

  return payment;
};

// Verify Razorpay signature and mark both Payment & Order as Paid
exports.verifyPayment = async ({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) => {
  const payment = await Payment.findOne({ razorpayOrderId });
  if (!payment) {
    throw new Error("Payment record not found");
  }

  // Verify HMAC SHA256 signature if RAZORPAY_KEY_SECRET is configured
  if (process.env.RAZORPAY_KEY_SECRET && razorpaySignature) {
    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpaySignature) {
      payment.status = "Failed";
      await payment.save();
      throw new Error("Invalid payment signature");
    }
  }

  payment.razorpayPaymentId = razorpayPaymentId || `pay_${Date.now()}`;
  payment.razorpaySignature = razorpaySignature || "verified_manual";
  payment.status = "Paid";
  await payment.save();

  // Sync Order paymentStatus and credit Vendor earnings if not already Paid
  const order = await Order.findById(payment.orderId);
  if (order && order.paymentStatus !== "Paid") {
    order.paymentStatus = "Paid";
    await order.save();

    if (order.vendorId && order.vendorAmount > 0) {
      await Vendor.findByIdAndUpdate(order.vendorId, {
        $inc: { earnings: order.vendorAmount },
      });
    }
  }

  return payment;
};

// Get all payments for Admin Dashboard
exports.getAllPayments = async () => {
  return await Payment.find()
    .populate({
      path: "orderId",
      select: "totalAmount orderStatus paymentStatus customerId vendorId",
      populate: [
        { path: "customerId", select: "name email" },
        { path: "vendorId", select: "businessName" },
      ],
    })
    .sort({ createdAt: -1 });
};

// Admin manual status update (Pending / Paid / Failed)
exports.updatePaymentStatus = async (paymentId, status) => {
  const payment = await Payment.findByIdAndUpdate(
    paymentId,
    { status },
    { new: true, runValidators: true }
  );

  if (!payment) {
    throw new Error("Payment not found");
  }

  if (payment.orderId) {
    await Order.findByIdAndUpdate(payment.orderId, {
      paymentStatus: status,
    });
  }

  return payment;
};