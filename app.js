let state = [
  { id: 1, title: 'Crear estructura HTML', desc: 'Definir el layout básico del Kanban', status: 'todo' },
  { id: 2, title: 'Estilizar con CSS', desc: 'Aplicar variables y diseño responsive', status: 'in-progress' },
  { id: 3, title: 'Configurar entorno', desc: 'Instalar herramientas de desarrollo', status: 'done' }
];

class TaskBadge extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
  }

  static get observedAttributes() {
    return ['count'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      this.render();
    }
  }

  render() {
    const val = this.getAttribute('count') || '0';
    this.shadowRoot.innerHTML = `
      <style>
        .badge {
          background: var(--accent, #4f46e5);
          color: white;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 0.85rem;
          font-weight: 600;
          font-family: system-ui, sans-serif;
        }
      </style>
      <span class="badge">Total tareas: ${val}</span>
    `;
  }
}

customElements.define('task-badge', TaskBadge);

function createTaskCard(task) {
  const template = document.querySelector('#task-card-template');
  const clone = template.content.cloneNode(true);

  clone.querySelector('.task-title').textContent = task.title;
  clone.querySelector('.task-desc').textContent = task.desc;

  const article = clone.querySelector('.task-card');
  article.dataset.taskId = task.id;

  const select = clone.querySelector('.task-status-select');
  select.value = task.status;

  if (task.status === 'done') {
    article.classList.add('completed');
  }

  return clone;
}

function renderAllTasks() {
  const todoList = document.querySelector('#todo-list');
  const inProgressList = document.querySelector('#in-progress-list');
  const doneList = document.querySelector('#done-list');

  todoList.innerHTML = '';
  inProgressList.innerHTML = '';
  doneList.innerHTML = '';

  state.forEach(task => {
    const cardElement = createTaskCard(task);
    
    if (task.status === 'todo') {
      todoList.appendChild(cardElement);
    } else if (task.status === 'in-progress') {
      inProgressList.appendChild(cardElement);
    } else if (task.status === 'done') {
      doneList.appendChild(cardElement);
    }
  });

  updateTaskCount();
}

function updateTaskCount() {
  const badge = document.querySelector('#global-badge');
  if (badge) {
    badge.setAttribute('count', state.length);
  }
}

const newTaskForm = document.querySelector('#new-task-form');
newTaskForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const titleInput = document.querySelector('#task-title-input');
  const descInput = document.querySelector('#task-desc-input');
  const statusSelect = document.querySelector('#task-status-select');

  const newTask = {
    id: Date.now(),
    title: titleInput.value.trim(),
    desc: descInput.value.trim(),
    status: statusSelect.value
  };

  state.push(newTask);
  renderAllTasks();
  newTaskForm.reset();
});

const board = document.querySelector('#board');

board.addEventListener('click', (e) => {
  const header = e.target.closest('.column-header');
  if (header) {
    const content = header.nextElementSibling;
    const icon = header.querySelector('.toggle-icon');
    
    content.classList.toggle('collapsed');
    icon.textContent = content.classList.contains('collapsed') ? '▶' : '▼';
    return;
  }

  const card = e.target.closest('.task-card');
  if (!card) return;

  const taskId = Number(card.dataset.taskId);
  const taskIndex = state.findIndex(t => t.id === taskId);

  if (e.target.matches('.btn-delete')) {
    if (taskIndex !== -1) {
      state.splice(taskIndex, 1);
      renderAllTasks();
    }
  }

  if (e.target.matches('.btn-up')) {
    const prevCard = card.previousElementSibling;
    if (prevCard && taskIndex > 0) {
      const prevId = Number(prevCard.dataset.taskId);
      const prevIndex = state.findIndex(t => t.id === prevId);
      
      [state[taskIndex], state[prevIndex]] = [state[prevIndex], state[taskIndex]];
      renderAllTasks();
    }
  }

  if (e.target.matches('.btn-down')) {
    const nextCard = card.nextElementSibling;
    if (nextCard && taskIndex !== -1 && taskIndex < state.length - 1) {
      const nextId = Number(nextCard.dataset.taskId);
      const nextIndex = state.findIndex(t => t.id === nextId);
      
      [state[taskIndex], state[nextIndex]] = [state[nextIndex], state[taskIndex]];
      renderAllTasks();
    }
  }
});

board.addEventListener('change', (e) => {
  if (e.target.matches('.task-status-select')) {
    const card = e.target.closest('.task-card');
    if (!card) return;

    const taskId = Number(card.dataset.taskId);
    const task = state.find(t => t.id === taskId);

    if (task) {
      task.status = e.target.value;
      renderAllTasks();
    }
  }
});

document.addEventListener('DOMContentLoaded', () => {
  renderAllTasks();
});