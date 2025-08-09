const qs = sel => document.querySelector(sel);
const todayISO = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toLocaleDateString('en-CA'); 
};

const STORAGE_KEY = 'todo_tasks_v1';
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

const form = qs('#taskForm');
const titleInput = qs('#title');
const dateInput = qs('#dueDate');
const titleError = qs('#titleError');
const dateError = qs('#dateError');
const taskList = qs('#taskList');
const emptyMsg = qs('#emptyMsg');
const taskCount = qs('#taskCount');
const searchInput = qs('#search');
const filterDate = qs('#filterDate');
const clearFormBtn = qs('#clearForm');
const clearAllBtn = qs('#clearAll');


function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function render() {
  const q = searchInput.value.trim().toLowerCase();
  const filter = filterDate.value;
  const todayStr = todayISO();

  const filtered = tasks.filter(t => {
    if (q && !t.title.toLowerCase().includes(q)) return false;

    const taskDateStr = t.dueDate;

    if (filter === 'today') {
      return taskDateStr === todayStr;
    } else if (filter === 'overdue') {
      return taskDateStr < todayStr;
    } else if (filter === 'upcoming') {
      return taskDateStr > todayStr;
    }
    return true;
  });

  taskList.innerHTML = '';
  emptyMsg.classList.toggle('hidden', filtered.length > 0);

  filtered.forEach(task => {
    const li = document.createElement('li');
    li.className = 'flex items-center justify-between p-3 border rounded-md';

    const meta = document.createElement('div');
    meta.className = 'text-sm';
    meta.innerHTML = `
      <div class="font-medium text-slate-800">${task.title}</div>
      <div class="text-xs text-slate-500">${formatDateLocal(task.dueDate)}</div>
    `;

    const actions = document.createElement('div');
    actions.className = 'flex items-center gap-2';

    // Badge status — bandingkan string tanggal langsung
    const taskDateStr = task.dueDate;
    const badge = document.createElement('span');
    badge.className = 'text-xs px-2 py-1 rounded-full';
    if (taskDateStr < todayStr) {
      badge.textContent = 'Terlambat';
      badge.classList.add('bg-red-100', 'text-red-700');
    } else if (taskDateStr === todayStr) {
      badge.textContent = 'Hari ini';
      badge.classList.add('bg-yellow-100', 'text-yellow-800');
    } else {
      badge.textContent = 'Akan datang';
      badge.classList.add('bg-green-100', 'text-green-700');
    }
    actions.appendChild(badge);

    const del = document.createElement('button');
    del.className = 'px-3 py-1 text-sm rounded border text-red-600 hover:bg-red-50';
    del.textContent = 'Hapus';
    del.addEventListener('click', () => {
      if (confirm('Hapus tugas ini?')) {
        tasks = tasks.filter(tt => tt.id !== task.id);
        save();
        render();
      }
    });

    actions.appendChild(del);
    li.appendChild(meta);
    li.appendChild(actions);
    taskList.appendChild(li);
  });

  taskCount.textContent = `${tasks.length} tugas`;
}

function formatDateLocal(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' });
}

function validateInputs(title, dueDate) {
  let ok = true;

  if (!title || title.trim() === '') {
    titleError.classList.remove('hidden');
    ok = false;
  } else {
    titleError.classList.add('hidden');
  }

  if (!dueDate) {
    dateError.classList.remove('hidden');
    ok = false;
  } else {
    dateError.classList.add('hidden');
  }

  return ok;
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const title = titleInput.value.trim();
  const dueDateVal = dateInput.value;

  if (!validateInputs(title, dueDateVal)) return;

  const task = {
    id: Date.now().toString(),
    title,
    dueDate: dueDateVal
  };
  tasks.push(task);
  save();
  render();
  form.reset();
});

clearFormBtn.addEventListener('click', () => {
  form.reset();
  titleError.classList.add('hidden');
  dateError.classList.add('hidden');
});

searchInput.addEventListener('input', () => render());
filterDate.addEventListener('change', () => render());

clearAllBtn.addEventListener('click', () => {
  if (tasks.length === 0) return alert('Tidak ada tugas untuk dihapus.');
  if (confirm('Hapus semua tugas?')) {
    tasks = [];
    save();
    render();
  }
});

render();
