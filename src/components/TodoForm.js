import React, { useState, useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';

const PRIORITIES = [
  { value: 'low', label: 'Low', color: '#3b82f6' },
  { value: 'medium', label: 'Medium', color: '#f59e0b' },
  { value: 'high', label: 'High', color: '#ef4444' },
];

export default function TodoForm({ task, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    dueDate: '',
    priority: 'medium',
    completed: false,
  });

  useEffect(() => {
    if (task) setForm({ ...task });
  }, [task]);

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSubmit(form);
  };

  const isEdit = Boolean(task);

  return (
    <div className="todo-form-card">
      <div className="form-header">
        <div className="form-title-area">
          <Sparkles size={16} className="form-icon" />
          <h2>{isEdit ? 'Edit Task' : 'New Task'}</h2>
        </div>
        <button className="form-close" onClick={onCancel}><X size={18} /></button>
      </div>

      <form onSubmit={handleSubmit} className="form-body">
        <div className="form-group">
          <label>Title <span className="required">*</span></label>
          <input
            className="form-input"
            placeholder="What needs to be done?"
            value={form.title}
            onChange={e => set('title', e.target.value)}
            autoFocus
            required
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            className="form-input form-textarea"
            placeholder="Add more context or notes..."
            value={form.description}
            onChange={e => set('description', e.target.value)}
            rows={3}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Due Date</label>
            <input
              className="form-input"
              type="date"
              value={form.dueDate}
              onChange={e => set('dueDate', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Priority</label>
            <div className="priority-selector">
              {PRIORITIES.map(p => (
                <button
                  key={p.value}
                  type="button"
                  className={`priority-option ${form.priority === p.value ? 'selected' : ''}`}
                  style={{ '--p-color': p.color }}
                  onClick={() => set('priority', p.value)}
                >
                  <span className="p-dot" style={{ background: p.color }} />
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {isEdit && (
          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={form.completed}
                onChange={e => set('completed', e.target.checked)}
                className="form-checkbox"
              />
              Mark as completed
            </label>
          </div>
        )}

        <div className="form-actions">
          <button type="button" className="btn-cancel" onClick={onCancel}>Cancel</button>
          <button type="submit" className="btn-submit">
            {isEdit ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </form>
    </div>
  );
}
