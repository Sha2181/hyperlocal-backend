const orderService = require("./order.service");

exports.createOrder = async (req, res) => {
  try {
    const order = await orderService.createOrder(
      req.body,
      req.user.id
    );

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await orderService.getAllOrders();

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await orderService.getOrderById(req.params.id);

    res.json(order);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};