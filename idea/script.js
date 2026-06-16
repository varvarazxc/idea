// ----- Утилиты -----
function getUsers() {
  return JSON.parse(localStorage.getItem('users')) || [];
}

function saveUsers(users) {
  localStorage.setItem('users', JSON.stringify(users));
}

function getCurrentUser() {
  return localStorage.getItem('currentUser') || null;
}

function setCurrentUser(username) {
  if (username) {
    localStorage.setItem('currentUser', username);
  } else {
    localStorage.removeItem('currentUser');
  }
}

function getIdeas() {
  return JSON.parse(localStorage.getItem('ideas')) || [];
}

function saveIdeas(ideas) {
  localStorage.setItem('ideas', JSON.stringify(ideas));
}

// ----- Инициализация -----
let currentUser = getCurrentUser();
let ideas = getIdeas();
let filteredIdeas = [...ideas];

// ----- DOM-элементы -----
const authSection = document.getElementById('auth-section');
const mainContent = document.getElementById('main-content');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const userGreeting = document.getElementById('user-greeting');
const logoutBtn = document.getElementById('logout-btn');

const loginUsername = document.getElementById('login-username');
const loginPassword = document.getElementById('login-password');
const loginBtn = document.getElementById('login-btn');

const regUsername = document.getElementById('reg-username');
const regPassword = document.getElementById('reg-password');
const registerBtn = document.getElementById('register-btn');

const showRegisterLink = document.getElementById('show-register');
const showLoginLink = document.getElementById('show-login');

const ideaTitle = document.getElementById('idea-title');
const ideaText = document.getElementById('idea-text');
const ideaTags = document.getElementById('idea-tags');
const addIdeaBtn = document.getElementById('add-idea-btn');

const filterTags = document.getElementById('filter-tags');
const filterBtn = document.getElementById('filter-btn');
const resetFilterBtn = document.getElementById('reset-filter-btn');

const ideasList = document.getElementById('ideas-list');

// ----- Переключение форм -----
showRegisterLink.addEventListener('click', (e) => {
  e.preventDefault();
  loginForm.style.display = 'none';
  registerForm.style.display = 'block';
});

showLoginLink.addEventListener('click', (e) => {
  e.preventDefault();
  registerForm.style.display = 'none';
  loginForm.style.display = 'block';
});

// ----- Регистрация -----
registerBtn.addEventListener('click', () => {
  const username = regUsername.value.trim();
  const password = regPassword.value.trim();
  if (!username || !password) {
    alert('Заполните все поля');
    return;
  }
  const users = getUsers();
  if (users.find(u => u.username === username)) {
    alert('Пользователь уже существует');
    return;
  }
  users.push({ username, password });
  saveUsers(users);
  alert('Регистрация успешна! Теперь войдите.');
  registerForm.style.display = 'none';
  loginForm.style.display = 'block';
  regUsername.value = '';
  regPassword.value = '';
});

// ----- Вход -----
loginBtn.addEventListener('click', () => {
  const username = loginUsername.value.trim();
  const password = loginPassword.value.trim();
  if (!username || !password) {
    alert('Введите имя и пароль');
    return;
  }
  const users = getUsers();
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) {
    alert('Неверное имя или пароль');
    return;
  }
  currentUser = username;
  setCurrentUser(username);
  renderApp();
});

// ----- Выход -----
logoutBtn.addEventListener('click', () => {
  setCurrentUser(null);
  currentUser = null;
  renderApp();
});

// ----- Добавление идеи -----
addIdeaBtn.addEventListener('click', () => {
  if (!currentUser) return;
  const title = ideaTitle.value.trim();
  const text = ideaText.value.trim();
  const tags = ideaTags.value.split(',').map(t => t.trim()).filter(t => t);
  if (!title || !text) {
    alert('Заголовок и описание обязательны');
    return;
  }
  const newIdea = {
    id: Date.now(),
    title,
    text,
    tags,
    author: currentUser,
    createdAt: new Date().toLocaleString()
  };
  ideas.push(newIdea);
  saveIdeas(ideas);
  filteredIdeas = [...ideas];
  ideaTitle.value = '';
  ideaText.value = '';
  ideaTags.value = '';
  renderIdeas();
});

// ----- Фильтрация -----
filterBtn.addEventListener('click', () => {
  const filterStr = filterTags.value.trim();
  if (!filterStr) {
    filteredIdeas = [...ideas];
    renderIdeas();
    return;
  }
  const filterTagsArr = filterStr.split(',').map(t => t.trim().toLowerCase()).filter(t => t);
  filteredIdeas = ideas.filter(idea => 
    filterTagsArr.some(tag => idea.tags.map(t => t.toLowerCase()).includes(tag))
  );
  renderIdeas();
});

resetFilterBtn.addEventListener('click', () => {
  filterTags.value = '';
  filteredIdeas = [...ideas];
  renderIdeas();
});

// ----- Удаление идеи -----
function deleteIdea(id) {
  if (!confirm('Удалить идею?')) return;
  ideas = ideas.filter(idea => idea.id !== id);
  saveIdeas(ideas);
  filteredIdeas = filteredIdeas.filter(idea => idea.id !== id);
  renderIdeas();
}

// ----- Рендер списка идей -----
function renderIdeas() {
  if (!ideasList) return;
  if (filteredIdeas.length === 0) {
    ideasList.innerHTML = '<div class="empty">😕 Нет идей. Добавьте первую!</div>';
    return;
  }
  ideasList.innerHTML = filteredIdeas.map(idea => `
    <div class="idea-card">
      <h3>${escapeHtml(idea.title)}</h3>
      <p>${escapeHtml(idea.text)}</p>
      <div class="tags">
        ${idea.tags.map(tag => `<span class="tag">#${escapeHtml(tag)}</span>`).join('')}
      </div>
      <small>👤 ${escapeHtml(idea.author)} · ${idea.createdAt}</small>
      ${idea.author === currentUser ? `<button class="delete-btn" data-id="${idea.id}">🗑 Удалить</button>` : ''}
    </div>
  `).join('');

  // Вешаем события на кнопки удаления
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = Number(e.target.dataset.id);
      deleteIdea(id);
    });
  });
}

// Простейшая защита от XSS (для текста)
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ----- Общий рендер (показываем нужный блок) -----
function renderApp() {
  if (currentUser) {
    authSection.style.display = 'none';
    mainContent.style.display = 'block';
    userGreeting.textContent = `👋 Привет, ${currentUser}`;
    logoutBtn.style.display = 'inline-block';
    // Подгружаем свежие идеи
    ideas = getIdeas();
    filteredIdeas = [...ideas];
    renderIdeas();
  } else {
    authSection.style.display = 'block';
    mainContent.style.display = 'none';
    userGreeting.textContent = '';
    logoutBtn.style.display = 'none';
    // Показываем форму входа
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
    loginUsername.value = '';
    loginPassword.value = '';
  }
}

// ----- Старт -----
renderApp();