const authService = require("./auth.service");

exports.register = async (req, res) => {
  try {
    const user = await authService.registerUser(req.body);
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { phone, password } = req.body;
    const data = await authService.loginUser(phone, password);
    res.json(data);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};