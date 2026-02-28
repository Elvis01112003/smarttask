import React from 'react';
import { Brain, X, CheckCircle, Clock, Circle, AlertCircle } from 'lucide-react';
import styles from './AISummary.module.css';

export default function AISummary({ summary, onClose }) {
  const { summary: text, stats } = summary;
  return (
    <div className={styles.banner}>
      <div className={styles.iconWrap}><Brain size={18} /></div>
      <div className={styles.content}>
        <p className={styles.text}>{text}</p>
        <div className={styles.stats}>
          <Stat icon={Circle} label="To Do" value={stats.todo} color="#64748b" />
          <Stat icon={Clock} label="In Progress" value={stats.in_progress} color="#f59e0b" />
          <Stat icon={CheckCircle} label="Done" value={stats.done} color="#10b981" />
          {stats.overdue?.length > 0 && (
            <Stat icon={AlertCircle} label="Overdue" value={stats.overdue.length} color="#ef4444" />
          )}
        </div>
      </div>
      <button className={styles.close} onClick={onClose}><X size={15} /></button>
    </div>
  );
}

function Stat({ icon: Icon, label, value, color }) {
  return (
    <span className={styles.stat}>
      <Icon size={12} style={{ color }} />
      <span style={{ color }}>{value}</span>
      <span>{label}</span>
    </span>
  );
}
