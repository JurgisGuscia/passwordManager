function hideAllScreens() {
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('registerScreen').classList.add('hidden');
  document.getElementById('dashBoard').classList.add('hidden');
  document.getElementById('addPasswordScreen').classList.add('hidden');
}

function showRegisterScreen() {
  hideAllScreens();
  document.getElementById('registerScreen').classList.remove('hidden');
}

function showLoginScreen() {
  hideAllScreens();
  document.getElementById('loginScreen').classList.remove('hidden');
}

document.getElementById('addPassword').addEventListener('click', () => {
  hideAllScreens();
  document.getElementById('addPasswordScreen').classList.remove('hidden');
});

document.getElementById('cancelNewPassButton').addEventListener('click', () => {
  const titleInput = document.getElementById('titleInput');
  const urlInput = document.getElementById('urlInput');
  const passwordInput = document.getElementById('passwordAddInput');
  const notesInput = document.getElementById('notesInput');
  titleInput.value = '';
  urlInput.value = '';
  passwordInput.value = '';
  notesInput.value = '';
  hideAllScreens();
  document.getElementById('dashBoard').classList.remove('hidden');
});
