const bcrypt = require('bcrypt');
const { readUsers, writeUsers, createUserVault } = require('./fileManager');
const session = require('./sessionService');

async function registerUser({ username, password }) {
  const passwordHash = await hashPassword(password);
  const user = {
    id: Date.now().toString(),
    username,
    passwordHash,
  };
  await addUser(user);
  await createUserVault(user.id);
}

async function loginUser({ username, password }) {
  const users = await readUsers();
  const user = users.find((u) => u.username === username);
  if (!user) {
    return {
      success: false,
      message: 'Invalid username or password.',
    };
  }
  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    return {
      success: false,
      message: 'Invalid username or password.',
    };
  }
  return {
    success: true,
    message: 'Login successful.',
    user: {
      id: user.id,
      username: user.username,
    },
  };
}

async function addUser(user) {
  const users = await readUsers();
  const usernameExists = users.some((u) => u.username === user.username);
  if (usernameExists) {
    console.log('Username already exists.');
    return;
  }
  users.push(user);
  await writeUsers(users);
}

async function hashPassword(password) {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
}

module.exports = {
  registerUser,
  loginUser,
};
