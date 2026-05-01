const path = require('path');
const fs = require('fs/promises');
const crypto = require('crypto');

const usersFilePath = path.join(__dirname, '../data/users.csv.enc');

const ALGORITHM = 'aes-256-cbc';
const SECRET_KEY = crypto.createHash('sha256').update('my-secret-master-key').digest();

function getVaultPath(userId) {
  return path.join(__dirname, `../data/vaults/${userId}.csv.enc`);
}

function encryptText(text) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, SECRET_KEY, iv);

  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  return iv.toString('hex') + ':' + encrypted;
}

function decryptText(encryptedText) {
  const [ivHex, encrypted] = encryptedText.split(':');

  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv(ALGORITHM, SECRET_KEY, iv);

  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}

async function readUsers() {
  try {
    const encryptedText = await fs.readFile(usersFilePath, 'utf8');
    const csvText = decryptText(encryptedText);
    const lines = csvText.trim().split('\n');
    const rows = lines.slice(1);
    return rows.map((line) => {
      const [id, username, passwordHash, createdAt] = line.split(',');
      return { id, username, passwordHash, createdAt };
    });
  } catch (error) {
    return [];
  }
}

async function readUserVault(userId) {
  const vaultPath = path.join(__dirname, '../data/vaults', `${userId}.csv.enc`);

  try {
    const encryptedText = await fs.readFile(vaultPath, 'utf8');
    const csvText = decryptText(encryptedText);

    const lines = csvText.trim().split('\n');
    const rows = lines.slice(1);

    return rows.map((line) => {
      const [id, title, username, password, url, notes] = line.split(',');

      return {
        id,
        title,
        username,
        password,
        url,
        notes,
      };
    });
  } catch (error) {
    console.error('Failed to read user vault:', error);

    return [];
  }
}

async function writeUserVault(userId, vault) {
  const vaultPath = getVaultPath(userId);

  const header = 'id,title,username,password,url,notes\n';

  const rows = vault
    .map((entry) => {
      return `${entry.id},${entry.title},${entry.username},${entry.password},${entry.url},${entry.notes}`;
    })
    .join('\n');

  const csvText = header + rows + '\n';
  const encryptedText = encryptText(csvText);

  await fs.writeFile(vaultPath, encryptedText, 'utf8');
}

async function writeUsers(users) {
  const header = 'id,username,passwordHash\n';
  const rows = users.map((user) => `${user.id},${user.username},${user.passwordHash}`).join('\n');
  const csvText = header + rows + '\n';
  const encryptedText = encryptText(csvText);
  await fs.writeFile(usersFilePath, encryptedText, 'utf8');
}

async function createUserVault(userId) {
  const vaultsDir = path.join(__dirname, '../data/vaults');
  const vaultPath = path.join(vaultsDir, `${userId}.csv.enc`);
  const header = 'id,title,username,password,url,notes\n';
  const encryptedText = encryptText(header);
  await fs.writeFile(vaultPath, encryptedText, 'utf8');
}

module.exports = {
  readUsers,
  writeUsers,
  createUserVault,
  readUserVault,
  writeUserVault,
};
