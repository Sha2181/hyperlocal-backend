const Vendor = require("../vendor/vendor.model");
const Service = require("../service/service.model");
const Order = require("../order/order.model");
const Category = require("../category/category.model");
const User = require("../user/user.model");

exports.getDashboardStats = async () => {
  const [
    totalVendors,
    totalServices,
    totalOrders,
    totalCategories,
    totalCustomers,
    completedOrders,
    pendingOrders,
    cancelledOrders,
    processingOrders,
    revenueResult,
    monthlyRevenueRaw,
    recentOrdersRaw,
  ] = await Promise.all([
    Vendor.countDocuments(),
    Service.countDocuments(),
    Order.countDocuments(),
    Category.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Order.countDocuments({ orderStatus: { $in: ["Completed", "Delivered"] } }),
    Order.countDocuments({ orderStatus: { $in: ["Pending", "Placed"] } }),
    Order.countDocuments({ orderStatus: "Cancelled" }),
    Order.countDocuments({
      orderStatus: {
        $in: [
          "Confirmed",
          "Accepted",
          "Pickup Scheduled",
          "Picked Up",
          "In Washing",
          "Ironing",
          "Ready For Delivery",
          "Out For Delivery",
        ],
      },
    }),
    Order.aggregate([
      { $match: { orderStatus: { $ne: "Cancelled" } } },
      { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } },
    ]),
    Order.aggregate([
      { $match: { orderStatus: { $ne: "Cancelled" } } },
      {
        $group: {
          _id: { $month: "$createdAt" },
          revenue: { $sum: "$totalAmount" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("customerId", "name")
      .populate("services.serviceId", "name"),
  ]);

  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  const monthlyRevenue = monthlyRevenueRaw.map((item) => ({
    month: monthNames[item._id - 1] || "N/A",
    revenue: item.revenue,
  }));

  const recentOrders = recentOrdersRaw.map((o) => ({
    id: `#${o._id.toString().slice(-4).toUpperCase()}`,
    customer: o.customerId?.name || "Customer",
    service:
      o.services?.[0]?.serviceId?.name ||
      `${o.services?.length || 0} Service(s)`,
    status: o.orderStatus,
    amount: `₹${o.totalAmount}`,
  }));

  return {
    totalVendors,
    totalServices,
    totalOrders,
    totalCategories,
    totalCustomers,
    statusCounts: {
      completed: completedOrders,
      processing: processingOrders,
      pending: pendingOrders,
      cancelled: cancelledOrders,
    },
    totalRevenue: revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0,
    monthlyRevenue,
    recentOrders,
  };
};