const serviceService = require("./service.service");

exports.createService = async (req, res) => {
  try {
    const service = await serviceService.createService(
      req.body,
      req.user.id
    );
    res.json(service);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getServices = async (req, res) => {
  const services = await serviceService.getServices();
  res.json(services);
}; 