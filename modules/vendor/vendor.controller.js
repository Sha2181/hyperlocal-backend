const vendorService = require("./vendor.service");

exports.createVendor = async (req, res) => {
  try {
    const vendor = await vendorService.createVendor(
      req.body,
      req.user.id
    );
    res.json(vendor);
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
