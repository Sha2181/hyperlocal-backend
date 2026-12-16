const ordersService = require("./order.service");

exports.createOrder = async (req, res) => {
  try {
    const userId = req.user ? req.user.id || req.user._id : null;
    const order = await ordersService.createOrder(req.body, userId);

    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await ordersService.getAllOrders();

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await ordersService.getOrderById(req.params.id);

    res.json(order);
  } catch (error) {
    res.status(404).json({
      message: error.message,
    });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const order = await ordersService.updateOrderStatus(
      req.params.id,
      req.body.orderStatus
    );

    res.json(order);
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};