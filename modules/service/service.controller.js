const servicesService = require("./service.service");

exports.createService = async (req, res) => {
  try {
    const userId = req.user ? req.user.id || req.user._id : null;
    const service = await servicesService.createService(req.body, userId);
    res.status(201).json(service);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getServices = async (req, res) => {
  try {
    const services = await servicesService.getServices();
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateService = async (req, res) => {
  try {
    const service = await servicesService.updateService(req.params.id, req.body);
    res.json(service);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteService = async (req, res) => {
  try {
    await servicesService.deleteService(req.params.id);
    res.json({ message: "Service deleted successfully" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};