const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/user.repository');

const registerUser = async ({ name, email, password }) => {
  const existingUser = await userRepository.findUserByEmail(email);

  if (existingUser) {
    const error = new Error('Email already registered');
    error.statusCode = 409;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  return userRepository.createUser({
    name,
    email,
    password: hashedPassword
  });
};

module.exports = { registerUser };