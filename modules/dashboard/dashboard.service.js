const Vendor = require("../vendor/vendor.model");
const Service = require("../service/service.model");
const Order = require("../order/order.model");
const Category = require("../category/category.model");

exports.getDashboardStats = async () => {
  const [
    totalVendors,
    totalServices,
    totalOrders,
    totalCategories,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    revenueResult,
  ] = await Promise.all([
    Vendor.countDocuments(),
    Service.countDocuments(),
    Order.countDocuments(),
    Category.countDocuments(),
    Order.countDocuments({ orderStatus: "Pending" }),
    Order.countDocuments({ orderStatus: "Completed" }),
    Order.countDocuments({ orderStatus: "Cancelled" }),

    Order.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: "$totalAmount",
          },
        },
      },
    ]),
  ]);

  return {
    totalVendors,
    totalServices,
    totalOrders,
    totalCategories,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    totalRevenue:
      revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0,
  };
};