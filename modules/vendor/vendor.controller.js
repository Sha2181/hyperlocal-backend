const vendorService = require("./vendor.service");

exports.createVendor = async (req, res) => {
  try {
    const userId = req.user ? req.user.id || req.user._id : null;
    const vendor = await vendorService.createVendor(req.body, userId);
    res.status(201).json(vendor);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getAllVendors = async (req, res) => {
  try {
    const vendors = await vendorService.getVendors();
    res.json(vendors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateVendor = async (req, res) => {
  try {
    const vendor = await vendorService.updateVendor(req.params.id, req.body);
    res.json(vendor);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteVendor = async (req, res) => {
  try {
    await vendorService.deleteVendor(req.params.id);
    res.json({ message: "Vendor deleted successfully" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};