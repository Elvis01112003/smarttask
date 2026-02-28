import React, { useState } from 'react';
import { Calendar, Trash2, Edit3, ChevronRight, Sparkles, AlertCircle } from 'lucide-react';
import { format, isPast, parseISO } from 'date-fns';
import styles from './TaskCard.module.css';

const PRIORITY_COLORS = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' };
const STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
];

export default function TaskCard({ task, view, onEdit, onDelete, onStatusChange }) {
  const [confirmDel, setConfirmDel] = useState(false);
  const isOverdue = task.due_date && isPast(parseISO(task.due_date)) && task.status !== 'done';

  const handleDelete = () => {
    if (confirmDel) { onDelete(task.id); }
    else { setConfirmDel(true); setTimeout(() => setConfirmDel(false), 2500); }
  };

  if (view === 'list') {
    return (
      <div className={`${styles.listRow} ${task.status === 'done' ? styles.done : ''}`}>
        <select
          className={styles.statusSelect}
          value={task.status}
          onChange={e => onStatusChange(task.id, e.target.value)}
        >
          {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <div className={styles.listTitle}>
          <span className={styles.dot} style={{ background: PRIORITY_COLORS[task.priority] }} />
          <span>{task.title}</span>
          {task.ai_priority > 0 && (
            <span className={styles.aiScore}>
              <Sparkles size={10} /> {task.ai_priority}
            </span>
          )}
        </div>
        {task.due_date && (
          <span className={`${styles.date} ${isOverdue ? styles.overdue : ''}`}>
            {isOverdue && <AlertCircle size={11} />}
            {format(parseISO(task.due_date), 'MMM d')}
          </span>
        )}
        <div className={styles.listTags}>
          {task.tags.map(t => <span key={t} className={styles.tag}>{t}</span>)}
        </div>
        <div className={styles.listActions}>
          <button className={styles.iconBtn} onClick={() => onEdit(task)}><Edit3 size={14} /></button>
          <button className={`${styles.iconBtn} ${confirmDel ? styles.danger : ''}`} onClick={handleDelete}>
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.card} ${task.status === 'done' ? styles.done : ''}`}>
      <div className={styles.cardTop}>
        <div className={styles.badges}>
          <span className={styles.priority} style={{ color: PRIORITY_COLORS[task.priority], borderColor: PRIORITY_COLORS[task.priority] + '44', background: PRIORITY_COLORS[task.priority] + '18' }}>
            {task.priority}
          </span>
          {task.ai_priority > 0 && (
            <span className={styles.aiScore}>
              <Sparkles size={10} /> {task.ai_priority}
            </span>
          )}
        </div>
        <div className={styles.cardActions}>
          <button className={styles.iconBtn} onClick={() => onEdit(task)}><Edit3 size={13} /></button>
          <button className={`${styles.iconBtn} ${confirmDel ? styles.danger : ''}`} onClick={handleDelete}>
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      <h3 className={styles.cardTitle}>{task.title}</h3>

      {task.description && <p className={styles.cardDesc}>{task.description}</p>}

      {task.ai_reason && (
        <p className={styles.aiReason}><Sparkles size={10} /> {task.ai_reason}</p>
      )}

      {task.tags.length > 0 && (
        <div className={styles.tags}>
          {task.tags.map(t => <span key={t} className={styles.tag}>{t}</span>)}
        </div>
      )}

      <div className={styles.cardFooter}>
        {task.due_date ? (
          <span className={`${styles.date} ${isOverdue ? styles.overdue : ''}`}>
            {isOverdue && <AlertCircle size={11} />}
            <Calendar size={11} />
            {format(parseISO(task.due_date), 'MMM d, yyyy')}
          </span>
        ) : <span />}

        <select
          className={styles.statusSelectSm}
          value={task.status}
          onChange={e => onStatusChange(task.id, e.target.value)}
        >
          {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>
    </div>
  );
}
