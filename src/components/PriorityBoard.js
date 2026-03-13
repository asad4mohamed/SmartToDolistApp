import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { motion } from 'framer-motion';
import TaskCard from './TaskCard';

const COLUMNS = [
  { id: 'low', label: 'Low Priority', accent: '#3b82f6', glow: 'rgba(59,130,246,0.12)', dot: '#3b82f6' },
  { id: 'medium', label: 'Medium Priority', accent: '#f59e0b', glow: 'rgba(245,158,11,0.12)', dot: '#f59e0b' },
  { id: 'high', label: 'High Priority', accent: '#ef4444', glow: 'rgba(239,68,68,0.12)', dot: '#ef4444' },
];

function DroppableColumn({ column, tasks, onDelete, onToggle, onEdit }) {
  const { isOver, setNodeRef } = useDroppable({ id: column.id });
  const sorted = [...tasks].sort((a, b) => {
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return new Date(a.dueDate) - new Date(b.dueDate);
  });

  return (
    <div
      ref={setNodeRef}
      className={`priority-column ${isOver ? 'column-over' : ''}`}
      style={{ '--col-accent': column.accent, '--col-glow': column.glow }}
    >
      <div className="column-header">
        <div className="col-header-left">
          <span className="priority-dot" style={{ background: column.accent }} />
          <span className="column-title">{column.label}</span>
        </div>
        <span className="task-count">{tasks.length}</span>
      </div>

      <div className="column-drop-zone" style={{ background: isOver ? column.glow : 'transparent' }}>
        <SortableContext items={sorted.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {sorted.length === 0 ? (
            <div className="empty-column">
              <div className="empty-icon" style={{ borderColor: column.accent + '40', color: column.accent + '60' }}>
                <span style={{ fontSize: 22 }}>⊕</span>
              </div>
              <p>Drop tasks here</p>
            </div>
          ) : (
            <div className="cards-list">
              {sorted.map((task, i) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04, type: 'spring', stiffness: 400, damping: 28 }}
                >
                  <TaskCard
                    task={task}
                    onDelete={onDelete}
                    onToggle={onToggle}
                    onEdit={onEdit}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </SortableContext>
      </div>
    </div>
  );
}

export default function PriorityBoard({ tasks, onDelete, onToggle, onEdit }) {
  return (
    <div className="priority-board">
      {COLUMNS.map(col => (
        <DroppableColumn
          key={col.id}
          column={col}
          tasks={tasks.filter(t => t.priority === col.id)}
          onDelete={onDelete}
          onToggle={onToggle}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
}
