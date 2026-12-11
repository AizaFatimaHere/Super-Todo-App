// Flow To-Do — small steps, kept in one place.
let tasks = [];
let nextId = 1;
const taskList = document.querySelector('#taskList');
const taskInput = document.querySelector('#taskInput');
const emptyState = document.querySelector('#emptyState');
const statusMessage = document.querySelector('#statusMessage');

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
  tasks.unshift(task);
  taskInput.value = '';
  statusMessage.textContent = 'Task added.';
  saveTasks();
  render();
  taskInput.focus();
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

function render() {
  taskList.replaceChildren();
  let visibleTasks = [...tasks];
  emptyState.hidden = tasks.length > 0;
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
    item.append(check, title);
    const remove = document.createElement('button');
    remove.className = 'remove';
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Delete ${task.title}`);
    remove.addEventListener('click', () => deleteTask(task.id));
    item.append(remove);
    taskList.append(item);
  });
}

document.querySelector('#addBtn').addEventListener('click', addTask);
taskInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') addTask();
});
render();