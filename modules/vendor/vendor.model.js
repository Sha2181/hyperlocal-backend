const mongoose = require("mongoose");

const vendorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    businessName: {
      type: String,
      required: true,
    },
    city: String,
    isVerified: {
      type: Boolean,
      default: false,
    },
    commissionRate: {
      type: Number,
      default: 0.2, // 20%
    },
    earnings: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Vendor", vendorSchema);