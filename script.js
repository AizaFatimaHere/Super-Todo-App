// Flow To-Do — small steps, kept in one place.
let tasks = [];
let nextId = 1;
let currentFilter = 'all';
let searchQuery = '';
const taskList = document.querySelector('#taskList');
const taskInput = document.querySelector('#taskInput');
const emptyState = document.querySelector('#emptyState');
const statusMessage = document.querySelector('#statusMessage');
const STORAGE_KEY = 'flow_tasks';
const totalCount = document.querySelector('#totalCount');
const remainingCount = document.querySelector('#remainingCount');
const completedCount = document.querySelector('#completedCount');
const prioritySelect = document.querySelector('#prioritySelect');
const dueDateInput = document.querySelector('#dueDateInput');
const moodSelect = document.querySelector('#moodSelect');

function addTask() {
  const title = taskInput.value.trim();
  if (!title) {
    statusMessage.textContent = 'Please enter a task first.';
    taskInput.focus();
    return;
  }
  const task = {
    id: nextId++,
    title,
    completed: false
  };
  task.priority = prioritySelect.value;
  task.dueDate = dueDateInput.value;
  task.mood = moodSelect.value;
  tasks.unshift(task);
  taskInput.value = '';
  statusMessage.textContent = 'Task added.';
  saveTasks();
  render();
  taskInput.focus();
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    statusMessage.textContent = 'Could not save tasks in this browser.';
    console.warn('Task storage failed:', error);
  }
}

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    tasks = Array.isArray(saved) ? saved.filter(task => task && typeof task.title === 'string') : [];
    nextId = tasks.reduce((max, task) => Math.max(max, Number(task.id) || 0), 0) + 1;
  } catch (error) {
    tasks = [];
    console.warn('Saved tasks could not be read:', error);
  }
}

function toggleTask(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;
  task.completed = !task.completed;
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(item => item.id !== id);
  saveTasks();
  render();
}

function editTask(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;
  const updated = window.prompt('Edit task', task.title);
  if (updated === null) return;
  const title = updated.trim();
  if (!title) {
    statusMessage.textContent = 'A task cannot be empty.';
    return;
  }
  task.title = title;
  saveTasks();
  render();
}

function setFilter(filter) {
  currentFilter = filter;
  document.querySelectorAll('[data-filter]').forEach(button => {
    button.classList.toggle('active', button.dataset.filter === filter);
  });
  render();
}

function setSearch(value) {
  searchQuery = value.trim().toLowerCase();
  render();
}

function clearCompleted() {
  const completed = tasks.filter(task => task.completed).length;
  if (!completed) return;
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  statusMessage.textContent = `${completed} completed task${completed === 1 ? '' : 's'} cleared.`;
  render();
}

function render() {
  taskList.replaceChildren();
  let visibleTasks = [...tasks];
  if (currentFilter === 'active') visibleTasks = visibleTasks.filter(task => !task.completed);
  if (currentFilter === 'completed') visibleTasks = visibleTasks.filter(task => task.completed);
  if (searchQuery) visibleTasks = visibleTasks.filter(task => task.title.toLowerCase().includes(searchQuery));
  emptyState.hidden = tasks.length > 0;
  if (tasks.length && visibleTasks.length === 0) emptyState.textContent = 'No tasks match this view.';
  else emptyState.textContent = 'No tasks yet. Add one above to get started.';
  visibleTasks.forEach(task => {
    const item = document.createElement('li');
    item.className = 'task';
    if (task.completed) item.classList.add('is-complete');
    const check = document.createElement('button');
    check.className = 'check';
    check.type = 'button';
    check.textContent = task.completed ? '✓' : '○';
    check.setAttribute('aria-label', task.completed ? 'Mark task active' : 'Mark task complete');
    check.addEventListener('click', () => toggleTask(task.id));
    const title = document.createElement('span');
    title.className = 'task-title';
    title.textContent = task.title;
    title.title = 'Double-click to edit';
    title.addEventListener('dblclick', () => editTask(task.id));
    item.append(check, title);
    const priority = document.createElement('span');
    priority.className = `tag priority-${task.priority || 'medium'}`;
    priority.textContent = task.priority || 'medium';
    item.append(priority);
    if (task.dueDate) {
      const due = document.createElement('time');
      due.dateTime = task.dueDate;
      due.textContent = `Due ${task.dueDate}`;
      if (!task.completed && task.dueDate < new Date().toISOString().slice(0, 10)) due.classList.add('overdue');
      item.append(due);
    }
    if (task.mood) {
      const mood = document.createElement('span');
      mood.className = 'tag';
      mood.textContent = task.mood;
      item.append(mood);
    }
    const remove = document.createElement('button');
    remove.className = 'remove';
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Delete ${task.title}`);
    remove.addEventListener('click', () => deleteTask(task.id));
    item.append(remove);
    taskList.append(item);
  });
  const completed = tasks.filter(task => task.completed).length;
  totalCount.textContent = tasks.length;
  remainingCount.textContent = tasks.length - completed;
  completedCount.textContent = completed;
  const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  document.querySelector('#progressFill').style.width = `${percent}%`;
  document.querySelector('#progressLabel').textContent = `${percent}% complete`;
}

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  localStorage.setItem('flow_theme', next);
  document.querySelector('#themeToggle').textContent = next === 'dark' ? '☀' : '☾';
}

function updateStreak() {
  const today = new Date().toDateString();
  const previous = localStorage.getItem('flow_last_done');
  let count = Number(localStorage.getItem('flow_streak') || 0);
  if (previous !== today && tasks.some(task => task.completed)) {
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    count = previous === yesterday ? count + 1 : 1;
    localStorage.setItem('flow_streak', String(count));
    localStorage.setItem('flow_last_done', today);
  }
  document.querySelector('#streak').textContent = `🔥 ${count} day streak`;
}

const quotes = ['Small steps add up.', 'Progress, not perfection.', 'One task at a time.', 'Make today count.'];

function rotateQuote() {
  const quote = document.querySelector('#quote');
  if (quote) quote.textContent = quotes[Math.floor(Math.random() * quotes.length)];
}

document.querySelector('#addBtn').addEventListener('click', addTask);
taskInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') addTask();
});
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => setFilter(button.dataset.filter)));
document.querySelector('#searchInput').addEventListener('input', event => setSearch(event.target.value));
document.querySelector('#themeToggle').addEventListener('click', toggleTheme);
const savedTheme = localStorage.getItem('flow_theme') || 'light';
document.documentElement.dataset.theme = savedTheme;
document.querySelector('#themeToggle').textContent = savedTheme === 'dark' ? '☀' : '☾';
document.querySelector('#clearCompletedBtn').addEventListener('click', clearCompleted);
document.addEventListener('keydown', event => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
    event.preventDefault();
    const search = document.querySelector('#searchInput');
    if (search) search.focus();
  }
});
loadTasks();
updateStreak();
rotateQuote();
setInterval(rotateQuote, 30000);
render();