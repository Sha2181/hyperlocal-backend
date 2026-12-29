const authService = require("./auth.service");
const Vendor = require("../vendor/vendor.model");

exports.register = async (req, res) => {
  try {
    const user = await authService.registerUser(req.body);

    // Automatically create the Vendor shop profile when registering as a vendor
    if (req.body.role === "vendor" && user && user._id) {
      const existingVendor = await Vendor.findOne({ userId: user._id });
      if (!existingVendor) {
        const rawRate = Number(req.body.commissionRate);
        // Convert percentage (e.g. 20) to decimal (0.2) to match vendor.model.js
        const commissionRate =
          !isNaN(rawRate) && rawRate > 1 ? rawRate / 100 : rawRate || 0.2;

        await Vendor.create({
          userId: user._id,
          businessName: req.body.businessName || req.body.name,
          city: req.body.city || "",
          isVerified: Boolean(req.body.isVerified || req.body.verified),
          commissionRate,
        });
      }
    }

    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const data = await authService.loginUser(req.body);
    res.json(data);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};