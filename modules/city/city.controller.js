const cityService = require("./city.service");

exports.createCity = async (req, res) => {
  try {
    const city = await cityService.createCity(req.body);
    res.status(201).json(city);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getAllCities = async (req, res) => {
  try {
    const cities = await cityService.getAllCities();
    res.json(cities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateCity = async (req, res) => {
  try {
    const city = await cityService.updateCity(req.params.id, req.body);
    res.json(city);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteCity = async (req, res) => {
  try {
    await cityService.deleteCity(req.params.id);
    res.json({ message: "City deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};