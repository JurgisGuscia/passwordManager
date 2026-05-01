const button = document.getElementById('writeFileBtn');
const result = document.getElementById('result');
const registerForm = document.getElementById('registerForm');

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const usernameInput = document.getElementById('usernameInput');
  const passwordInput = document.getElementById('passwordInput');
  const passwordInput2 = document.getElementById('passwordInput2');

  usernameInput.setCustomValidity('');
  passwordInput2.setCustomValidity('');

  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  const password2 = passwordInput2.value;

  if (username.includes(' ')) {
    usernameInput.setCustomValidity('Username cannot contain spaces.');
    usernameInput.reportValidity();
    return;
  }

  if (password !== password2) {
    passwordInput2.setCustomValidity('Passwords do not match.');
    passwordInput2.reportValidity();
    return;
  }

  const result = await window.api.register({ username, password });
});

const loginForm = document.getElementById('loginForm');

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const usernameInput = document.getElementById('usernameInputLogin');
  usernameInput.setCustomValidity('');

  const username = document.getElementById('usernameInputLogin').value.trim();
  const password = document.getElementById('passwordInputLogin').value;

  if (username.includes(' ')) {
    usernameInput.setCustomValidity('Username cannot contain spaces.');
    usernameInput.reportValidity();
    return;
  }
  const result = await window.api.login({ username, password });
  if (!result.success) {
    usernameInput.setCustomValidity('Invalid credentials.');
    usernameInput.reportValidity();
    return;
  }

  await showDashBoard();
  const user = await window.api.getCurrentUser();
  document.getElementById('usernameDisplay').textContent = user.username;
});

document.getElementById('filterInputField').addEventListener('input', () => {
  renderPasswordList();
});

async function filterPasswords(filterString) {
  const passwordList = await window.api.getVault();
  if (filterString.trim() === '') {
    return passwordList;
  }
  const filteredPasswords = passwordList.filter((entry) => {
    const title = entry.title || '';
    const url = entry.url || '';
    const notes = entry.notes || '';

    return (
      title.toLowerCase().includes(filterString) ||
      url.toLowerCase().includes(filterString) ||
      notes.toLowerCase().includes(filterString)
    );
  });
  return filteredPasswords;
}

async function renderPasswordList() {
  const passwordList = await window.api.getVault();

  const passwordListElement = document.getElementById('passwordList');
  passwordListElement.innerHTML = '';
  const passWorldFilter = document.getElementById('filterInputField').value;
  const passwords = await filterPasswords(passWorldFilter);

  passwords.forEach((entry) => {
    const div = document.createElement('div');
    div.classList.add('passwordItem');

    div.innerHTML = `
      <div class="passLineWrapper">
        <span class="passLineTitle">Title: </span>
        <input type="text" value="${entry.title}" disabled>
      </div>
      <div class="passLineWrapper">
        <span class="passLineTitle">Url: </span>
        <input type="text" value="${entry.url}" disabled> 
      </div>
      <div class="passLineWrapper">
        <span class="passLineTitle">Password: </span>
        <input id="${entry.id}" type="password" value="${entry.password}" disabled>
        <img class="svg" src="./img/show.svg" onMouseDown="showPassword(${entry.id})" onMouseUp="hidePassword(${entry.id})"/>
        <img id="copyToClipButton" class="svg" src="./img/copy.svg" onClick="copyToClip(${entry.id})"/>
        <img id="generateGoodPassButton" class="svg hidden" src="./img/mix.svg" onClick="asignStrongPassword(${entry.id})"/>
        <img class="svg" src="./img/edit.svg" onClick="turnPassEditable(${entry.id})"/>
        <img class="svg" src="./img/delete.svg" onClick="deletePasswordEntry(${entry.id})"/>
      </div>
      <div class="passLineWrapper">
        <span class="passLineTitle">Notes: </span>
        <input type="text" value="${entry.notes}" disabled>
      </div>
    `;

    passwordListElement.appendChild(div);
  });
}

function showPassword(id) {
  document.getElementById(id).type = 'text';
}

function hidePassword(id) {
  document.getElementById(id).type = 'password';
}

async function turnPassEditable(id) {
  const passField = document.getElementById(id);
  if (passField.disabled === true) {
    passField.nextElementSibling.nextElementSibling.classList.add('hidden');
    passField.nextElementSibling.nextElementSibling.nextElementSibling.classList.remove('hidden');
    passField.disabled = false;
    passField.focus();
    return;
  }
  passField.nextElementSibling.nextElementSibling.classList.remove('hidden');
  passField.nextElementSibling.nextElementSibling.nextElementSibling.classList.add('hidden');
  passField.disabled = true;
  const newPassword = passField.value;
  const result = await window.api.updatePassword({
    id,
    password: newPassword,
  });
  if (!result.success) {
    alert(result.message);
    return;
  }
  passwordList = result.passwords;
  renderPasswordList();
}

function asignStrongPassword(id) {
  document.getElementById(id).value = generatePassword();
}

async function deletePasswordEntry(id) {
  const result = await window.api.deletePassword(id);
  await renderPasswordList();
}

function copyToClip(id) {
  const copyText = document.getElementById(id);
  copyText.select();
  navigator.clipboard.writeText(copyText.value);
}

async function showDashBoard() {
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('registerScreen').classList.add('hidden');
  document.getElementById('addPasswordScreen').classList.add('hidden');
  document.getElementById('dashBoard').classList.remove('hidden');
  await renderPasswordList();
}

const addNewPassword = document.getElementById('addNewPassButton');
addNewPassword.addEventListener('click', async () => {
  const titleInput = document.getElementById('titleInput');
  const urlInput = document.getElementById('urlInput');
  const passwordInput = document.getElementById('passwordAddInput');
  const notesInput = document.getElementById('notesInput');
  titleInput.setCustomValidity('');
  passwordInput.setCustomValidity('');
  const title = document.getElementById('titleInput').value.trim();
  const url = document.getElementById('urlInput').value.trim();
  const password = document.getElementById('passwordAddInput').value;
  const notes = document.getElementById('notesInput').value.trim();

  if (title === '' && url === '') {
    titleInput.setCustomValidity('Title or URL must be provided.');
    titleInput.reportValidity();
    return;
  }

  if (password === '') {
    passwordInput.setCustomValidity('Password is required.');
    passwordInput.reportValidity();
    return;
  }
  const data = {
    title: document.getElementById('titleInput').value.trim(),
    password: document.getElementById('passwordAddInput').value,
    url: document.getElementById('urlInput').value.trim(),
    notes: document.getElementById('notesInput').value.trim(),
  };
  const result = await window.api.addPassword(data);

  titleInput.value = '';
  urlInput.value = '';
  passwordInput.value = '';
  notesInput.value = '';
  document.getElementById('addPasswordScreen').classList.add('hidden');
  document.getElementById('dashBoard').classList.remove('hidden');
  await renderPasswordList();
});

async function addNewPassResetForm() {
  const titleInput = document.getElementById('titleInput');
  const urlInput = document.getElementById('urlInput');
  const passwordInput = document.getElementById('passwordAddInput');
  const notesInput = document.getElementById('notesInput');
  titleInput.value = '';
  urlInput.value = '';
  passwordInput.value = '';
  notesInput.value = '';
  await renderPasswordList();
}

const logoutButton = document.getElementById('logoutButton');

logoutButton.addEventListener('click', async () => {
  document.getElementById('registerScreen').classList.add('hidden');
  document.getElementById('addPasswordScreen').classList.add('hidden');
  document.getElementById('dashBoard').classList.add('hidden');
  document.getElementById('loginScreen').classList.remove('hidden');
  await window.api.logout();
});
