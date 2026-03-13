import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { Pencil, Trash2, CheckCircle2, Circle, Calendar, GripVertical, AlertTriangle } from 'lucide-react';

const PRIORITY_COLORS = {
  low: { accent: '#3b82f6', bg: 'rgba(59,130,246,0.08)', border: 'rgba(59,130,246,0.2)' },
  medium: { accent: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)' },
  high: { accent: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)' },
};

function isOverdue(dueDate) {
  if (!dueDate) return false;
  return new Date(dueDate) < new Date(new Date().toDateString());
}

function formatDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function TaskCard({ task, onDelete, onToggle, onEdit, isDragging }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging: isSortableDragging } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSortableDragging ? 0.4 : 1,
  };

  const overdue = isOverdue(task.dueDate) && !task.completed;
  const colors = PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.low;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`task-card ${task.completed ? 'task-completed' : ''} ${overdue ? 'task-overdue' : ''} ${isDragging ? 'task-dragging' : ''}`}
    >
      <div
        className="drag-handle"
        {...attributes}
        {...listeners}
        title="Drag to move"
      >
        <GripVertical size={14} />
      </div>

      <div className="card-body">
        <div className="card-top">
          <button
            className={`complete-btn ${task.completed ? 'completed' : ''}`}
            onClick={() => onToggle(task.id)}
            title={task.completed ? 'Mark incomplete' : 'Mark complete'}
          >
            {task.completed
              ? <CheckCircle2 size={18} strokeWidth={1.5} />
              : <Circle size={18} strokeWidth={1.5} />
            }
          </button>

          <div className="card-content">
            <h3 className={`card-title ${task.completed ? 'struck' : ''}`}>{task.title}</h3>
            {task.description && (
              <p className="card-desc">{task.description}</p>
            )}
          </div>
        </div>

        <div className="card-footer">
          <div className="card-meta">
            {task.dueDate && (
              <span className={`due-date ${overdue ? 'overdue-date' : ''}`}>
                {overdue ? <AlertTriangle size={11} /> : <Calendar size={11} />}
                {formatDate(task.dueDate)}
              </span>
            )}
          </div>

          <div className="card-actions">
            <motion.button
              className="action-btn edit-btn"
              onClick={() => onEdit(task)}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              title="Edit task"
            >
              <Pencil size={13} strokeWidth={1.8} />
            </motion.button>
            <motion.button
              className="action-btn delete-btn"
              onClick={() => onDelete(task.id)}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              title="Delete task"
            >
              <Trash2 size={13} strokeWidth={1.8} />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
