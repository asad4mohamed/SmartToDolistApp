import React, { useState, useEffect, useCallback } from 'react';
import { DndContext, DragOverlay, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, CheckCircle2, Layers } from 'lucide-react';
import PriorityBoard from './components/PriorityBoard';
import TodoForm from './components/TodoForm';
import ProgressBar from './components/ProgressBar';
import TaskCard from './components/TaskCard';
import './styles/App.css';

const STORAGE_KEY = 'smart-todo-tasks';

const generateId = () => `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const defaultTasks = [
  { id: generateId(), title: 'Review project proposal', description: 'Go through the Q3 roadmap and leave comments', dueDate: new Date(Date.now() - 86400000).toISOString().split('T')[0], priority: 'high', completed: false, createdAt: Date.now() },
  { id: generateId(), title: 'Update design system', description: 'Sync tokens with Figma variables and export', dueDate: new Date(Date.now() + 172800000).toISOString().split('T')[0], priority: 'medium', completed: false, createdAt: Date.now() },
  { id: generateId(), title: 'Write unit tests', description: 'Cover edge cases for the auth flow', dueDate: new Date(Date.now() + 432000000).toISOString().split('T')[0], priority: 'low', completed: true, createdAt: Date.now() },
];

export default function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : defaultTasks;
    } catch { return defaultTasks; }
  });

  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [activeTask, setActiveTask] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const addTask = useCallback((taskData) => {
    const newTask = { ...taskData, id: generateId(), createdAt: Date.now() };
    setTasks(prev => [...prev, newTask]);
    setShowForm(false);
  }, []);

  const updateTask = useCallback((taskData) => {
    setTasks(prev => prev.map(t => t.id === taskData.id ? { ...t, ...taskData } : t));
    setEditTask(null);
  }, []);

  const deleteTask = useCallback((id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  const toggleComplete = useCallback((id) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  }, []);

  const handleDragStart = ({ active }) => {
    setActiveTask(tasks.find(t => t.id === active.id) || null);
  };

  const handleDragEnd = ({ active, over }) => {
    setActiveTask(null);
    if (!over) return;
    const overId = over.id;
    const priorities = ['low', 'medium', 'high'];
    const newPriority = priorities.includes(overId) ? overId : tasks.find(t => t.id === overId)?.priority;
    if (newPriority && active.id !== over.id) {
      setTasks(prev => prev.map(t => t.id === active.id ? { ...t, priority: newPriority } : t));
    }
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase()) ||
      task.description.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || (filter === 'completed' ? task.completed : !task.completed);
    return matchesSearch && matchesFilter;
  });

  const completedCount = tasks.filter(t => t.completed).length;
  const progressPct = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="app">
      <div className="noise-overlay" />

      <header className="app-header">
        <div className="header-left">
          <div className="logo-mark">
            <Layers size={20} strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="app-title">FlowDesk</h1>
            <p className="app-subtitle">Priority-driven task management</p>
          </div>
        </div>

        <div className="header-center">
          <div className="search-wrapper">
            <Search size={14} className="search-icon" />
            <input
              className="search-input"
              placeholder="Search tasks..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="header-right">
          <div className="filter-pills">
            {['all', 'incomplete', 'completed'].map(f => (
              <button
                key={f}
                className={`filter-pill ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <motion.button
            className="add-btn"
            onClick={() => { setEditTask(null); setShowForm(true); }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Plus size={16} strokeWidth={2} />
            New Task
          </motion.button>
        </div>
      </header>

      <div className="progress-section">
        <ProgressBar completed={completedCount} total={tasks.length} pct={progressPct} />
      </div>

      <main className="app-main">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <PriorityBoard
            tasks={filteredTasks}
            onDelete={deleteTask}
            onToggle={toggleComplete}
            onEdit={(task) => { setEditTask(task); setShowForm(true); }}
          />
          <DragOverlay dropAnimation={{ duration: 200 }}>
            {activeTask ? (
              <div style={{ transform: 'rotate(2deg)', opacity: 0.95 }}>
                <TaskCard task={activeTask} onDelete={() => {}} onToggle={() => {}} onEdit={() => {}} isDragging />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </main>

      <AnimatePresence>
        {showForm && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => e.target === e.currentTarget && (setShowForm(false), setEditTask(null))}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            >
              <TodoForm
                task={editTask}
                onSubmit={editTask ? updateTask : addTask}
                onCancel={() => { setShowForm(false); setEditTask(null); }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="stats-footer">
        <span><CheckCircle2 size={13} /> {completedCount} of {tasks.length} tasks completed</span>
        <span className="dot-sep">·</span>
        <span>{tasks.filter(t => !t.completed && t.dueDate && new Date(t.dueDate) < new Date()).length} overdue</span>
      </div>
    </div>
  );
}
