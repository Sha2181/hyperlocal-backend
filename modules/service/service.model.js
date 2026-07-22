const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
    },
    name: String,
    price: Number,
    duration: Number,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Service", serviceSchema);  