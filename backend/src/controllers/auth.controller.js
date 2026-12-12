const authService = require('../services/auth.service');

const register = async (req, res) => {
  try {
    await authService.registerUser(req.body);

    res.status(201).json({
      message: 'User registered successfully'
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message
    });
  }
};

module.exports = { register };