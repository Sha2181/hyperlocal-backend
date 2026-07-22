const Service = require("./service.model");

exports.createService = async (data, vendorId) => {
    return await Service.create({
        ...data,
        vendorId,
    });
};

exports.getServices = async () => {
    return await Service.find().populate(
        "vendorId",
        "businessName"
    );
};