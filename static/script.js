async function fetchTasks() {
  const res = await fetch('/api/tasks');
  const tasks = await res.json();
  const out = document.getElementById('tasks');
  const empty = document.getElementById('empty');
  out.innerHTML = '';
  if (!tasks.length) {
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';
  for (const t of tasks) {
    const created = new Date(t.created_at);
    const due = t.due ? new Date(t.due) : null;
    const div = document.createElement('div');
    div.className = 'd-flex align-items-start mb-2 p-2 rounded' + (t.done ? ' bg-light' : '');
    const left = document.createElement('div');
    left.style.width = '36px';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = t.done;
    cb.addEventListener('change', () => toggleTask(t.id));
    left.appendChild(cb);
    const body = document.createElement('div');
    body.className = 'flex-grow-1 ms-2';
    const title = document.createElement('div');
    title.textContent = t.title;
    if (t.done) title.className = 'task-done';
    const meta = document.createElement('div');
    meta.className = 'small text-muted';
    meta.textContent = 'Created: ' + created.toLocaleString();
    if (due) {
      const now = new Date();
      const diff = due - now;
      let dueText = 'Due: ' + due.toLocaleString();
      if (diff < 0) dueText += ' (past)';
      else if (diff < 1000 * 60 * 60 * 24) dueText += ' (today)';
      meta.textContent += ' · ' + dueText;
      if (diff >= 0 && diff < 1000 * 60 * 60 * 24) div.classList.add('due-soon');
    }
    body.appendChild(title);
    body.appendChild(meta);
    const del = document.createElement('button');
    del.className = 'btn btn-sm btn-outline-danger ms-2';
    del.textContent = 'Delete';
    del.addEventListener('click', () => deleteTask(t.id));
    div.appendChild(left);
    div.appendChild(body);
    div.appendChild(del);
    out.appendChild(div);
  }
}

async function addTask(ev) {
  ev.preventDefault();
  const title = document.getElementById('title').value.trim();
  const dueEl = document.getElementById('due');
  const due = dueEl.value ? new Date(dueEl.value).toISOString() : null;
  if (!title) return alert('Add a title');
  await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title, due })
  });
  document.getElementById('title').value = '';
  dueEl.value = '';
  fetchTasks();
}

async function toggleTask(id) {
  await fetch(`/api/tasks/${id}/toggle`, { method: 'POST' });
  fetchTasks();
}

async function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
  fetchTasks();
}

document.getElementById('addForm').addEventListener('submit', addTask);
window.addEventListener('load', fetchTasks);