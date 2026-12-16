const City = require("./city.model");

exports.createCity = async (data) => {
  return await City.create(data);
};

exports.getAllCities = async () => {
  return await City.find().sort({ createdAt: -1 });
};

exports.updateCity = async (id, data) => {
  const city = await City.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
  if (!city) throw new Error("City not found");
  return city;
};

exports.deleteCity = async (id) => {
  const city = await City.findByIdAndDelete(id);
  if (!city) throw new Error("City not found");
  return city;
};