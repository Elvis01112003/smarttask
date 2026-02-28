import React from 'react';
import TaskCard from './TaskCard';
import styles from './TaskBoard.module.css';

const COLUMNS = [
  { key: 'todo', label: 'To Do', color: '#64748b' },
  { key: 'in_progress', label: 'In Progress', color: '#f59e0b' },
  { key: 'done', label: 'Done', color: '#10b981' },
];

export default function TaskBoard({ tasks, view, onEdit, onDelete, onStatusChange }) {
  if (view === 'list') {
    return (
      <div className={styles.list}>
        {tasks.length === 0 && <EmptyState />}
        {tasks.map(task => (
          <TaskCard key={task.id} task={task} view="list" onEdit={onEdit} onDelete={onDelete} onStatusChange={onStatusChange} />
        ))}
      </div>
    );
  }

  return (
    <div className={styles.board}>
      {COLUMNS.map(col => {
        const colTasks = tasks.filter(t => t.status === col.key);
        return (
          <div key={col.key} className={styles.column}>
            <div className={styles.colHeader}>
              <span className={styles.colDot} style={{ background: col.color }} />
              <span className={styles.colLabel}>{col.label}</span>
              <span className={styles.colCount}>{colTasks.length}</span>
            </div>
            <div className={styles.colCards}>
              {colTasks.length === 0 && (
                <div className={styles.empty}>No tasks here</div>
              )}
              {colTasks.map(task => (
                <TaskCard key={task.id} task={task} view="card" onEdit={onEdit} onDelete={onDelete} onStatusChange={onStatusChange} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function EmptyState() {
  return (
    <div style={{ textAlign: 'center', color: 'var(--text3)', padding: '80px 20px' }}>
      <p style={{ fontSize: 16, fontWeight: 500 }}>No tasks found</p>
      <p style={{ fontSize: 13, marginTop: 6 }}>Create a new task to get started</p>
    </div>
  );
}
