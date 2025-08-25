import { useEffect, useState } from 'react'

const API_BASE = import.meta.env.VITE_API_URL || '';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [task, setTask] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadTodos() {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/todos`);
      const data = await res.json();
      setTodos(data);
    } catch (e) {
      setError('Failed to load todos');
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTodos();
  }, []);

  async function addTodo() {
    if (!task.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/api/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task })
      });
      const newTodo = await res.json();
      if (newTodo?.id) {
        setTodos([newTodo, ...todos]);
        setTask('');
      } else {
        alert('Failed to add todo');
      }
    } catch (e) {
      console.error(e);
      alert('Failed to add todo');
    }
  }

  return (
    <div style={{ maxWidth: 600, margin: '40px auto', padding: 20, fontFamily: 'sans-serif' }}>
      <h1>Todo App (React + Node + Postgres)</h1>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input
          style={{ flex: 1, padding: 10, border: '1px solid #ccc', borderRadius: 8 }}
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder="Enter a task"
        />
        <button onClick={addTodo} style={{ padding: '10px 16px', borderRadius: 8 }}>
          Add
        </button>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p style={{ color: 'red' }}>{error}</p>
      ) : (
        <ul>
          {todos.map(t => (
            <li key={t.id} style={{ padding: '6px 0' }}>{t.task}</li>
          ))}
        </ul>
      )}

      <p style={{ marginTop: 24, color: '#666' }}>
        Dev tip: In local dev, Vite proxies <code>/api</code> → <code>http://localhost:5000</code>. In production behind Nginx, keep API path as <code>/api</code>.
      </p>
    </div>
  );
}
