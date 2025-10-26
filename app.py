from flask import Flask, jsonify, request, render_template
import json
from uuid import uuid4
from datetime import datetime
from pathlib import Path

app = Flask(__name__)
DATA_FILE = Path(__file__).parent / 'tasks.json'


def load_tasks():
    if not DATA_FILE.exists():
        return []
    try:
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return []


def save_tasks(tasks):
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(tasks, f, indent=2, ensure_ascii=False)


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    return jsonify(load_tasks())


@app.route('/api/tasks', methods=['POST'])
def add_task():
    data = request.get_json() or {}
    title = (data.get('title') or '').strip()
    due = data.get('due') or None
    if not title:
        return jsonify({'error': 'Title required'}), 400
    tasks = load_tasks()
    task = {
        'id': str(uuid4()),
        'title': title,
        'created_at': datetime.utcnow().isoformat() + 'Z',
        'due': due,
        'done': False
    }
    tasks.insert(0, task)
    save_tasks(tasks)
    return jsonify(task), 201


@app.route('/api/tasks/<task_id>/toggle', methods=['POST'])
def toggle_task(task_id):
    tasks = load_tasks()
    for t in tasks:
        if t['id'] == task_id:
            t['done'] = not t['done']
            save_tasks(tasks)
            return jsonify(t)
    return jsonify({'error': 'Not found'}), 404


@app.route('/api/tasks/<task_id>', methods=['DELETE'])
def delete_task(task_id):
    tasks = load_tasks()
    new = [t for t in tasks if t['id'] != task_id]
    if len(new) == len(tasks):
        return jsonify({'error': 'Not found'}), 404
    save_tasks(new)
    return jsonify({'ok': True})


if __name__ == '__main__':
    if not DATA_FILE.exists():
        save_tasks([])
    app.run(debug=True)
