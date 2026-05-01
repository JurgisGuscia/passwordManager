let currentUser = null;
let currentVault = [];

function setCurrentUser(user) {
  currentUser = user;
}

function getCurrentUser() {
  return currentUser;
}

function addPassword(entry) {
  currentVault.push(entry);
}

function requireCurrentUser() {
  if (!currentUser) {
    throw new Error('Not logged in.');
  }
  return currentUser;
}

function clearCurrentUser() {
  currentUser = null;
}

function setVault(vault) {
  currentVault = vault;
}

function getVault() {
  return currentVault;
}

module.exports = {
  setCurrentUser,
  getCurrentUser,
  requireCurrentUser,
  clearCurrentUser,
  setVault,
  getVault,
  addPassword,
};
