const Order = require("../order/order.model");

exports.getBusinessReport = async ({ startDate, endDate } = {}) => {
  const dateFilter = { orderStatus: { $ne: "Cancelled" } };

  if (startDate || endDate) {
    dateFilter.createdAt = {};
    if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      dateFilter.createdAt.$lte = end;
    }
  }

  const [summaryRaw, vendorBreakdown, serviceBreakdown, ordersList] =
    await Promise.all([
      // 1. Overall revenue, commission, vendor payout, and order count
      Order.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            grossRevenue: { $sum: "$totalAmount" },
            totalCommission: { $sum: "$commissionAmount" },
            totalVendorPayout: { $sum: "$vendorAmount" },
          },
        },
      ]),

      // 2. Vendor-wise revenue & order breakdown
      Order.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: "$vendorId",
            ordersCount: { $sum: 1 },
            revenue: { $sum: "$totalAmount" },
            commission: { $sum: "$commissionAmount" },
            vendorPayout: { $sum: "$vendorAmount" },
          },
        },
        {
          $lookup: {
            from: "vendors",
            localField: "_id",
            foreignField: "_id",
            as: "vendor",
          },
        },
        { $unwind: { path: "$vendor", preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 1,
            businessName: { $ifNull: ["$vendor.businessName", "Unknown Vendor"] },
            city: { $ifNull: ["$vendor.city", "-"] },
            ordersCount: 1,
            revenue: 1,
            commission: 1,
            vendorPayout: 1,
          },
        },
        { $sort: { revenue: -1 } },
      ]),

      // 3. Service-wise breakdown
      Order.aggregate([
        { $match: dateFilter },
        { $unwind: "$services" },
        {
          $group: {
            _id: "$services.serviceId",
            totalQuantity: { $sum: "$services.quantity" },
            ordersCount: { $sum: 1 },
          },
        },
        {
          $lookup: {
            from: "services",
            localField: "_id",
            foreignField: "_id",
            as: "service",
          },
        },
        { $unwind: { path: "$service", preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 1,
            serviceName: { $ifNull: ["$service.name", "Service"] },
            unitPrice: { $ifNull: ["$service.price", 0] },
            totalQuantity: 1,
            ordersCount: 1,
            estimatedRevenue: {
              $multiply: ["$totalQuantity", { $ifNull: ["$service.price", 0] }],
            },
          },
        },
        { $sort: { totalQuantity: -1 } },
      ]),

      // 4. Detailed orders for CSV export
      Order.find(dateFilter)
        .populate("customerId", "name email")
        .populate("vendorId", "businessName city")
        .sort({ createdAt: -1 }),
    ]);

  const summary = summaryRaw[0] || {
    totalOrders: 0,
    grossRevenue: 0,
    totalCommission: 0,
    totalVendorPayout: 0,
  };

  summary.averageOrderValue =
    summary.totalOrders > 0
      ? Number((summary.grossRevenue / summary.totalOrders).toFixed(2))
      : 0;

  return {
    summary,
    vendorBreakdown,
    serviceBreakdown,
    orders: ordersList,
  };
};