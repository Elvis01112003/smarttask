import React from 'react';
import { Plus, Sparkles, LayoutGrid, List, Brain, Loader } from 'lucide-react';
import styles from './Header.module.css';

export default function Header({ onNew, onAIPrioritize, onSummarize, aiLoading, taskCount, view, setView }) {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <h1 className={styles.title}>Tasks</h1>
        <span className={styles.count}>{taskCount}</span>
      </div>
      <div className={styles.right}>
        <div className={styles.viewToggle}>
          <button className={`${styles.viewBtn} ${view === 'board' ? styles.activeView : ''}`} onClick={() => setView('board')}>
            <LayoutGrid size={15} />
          </button>
          <button className={`${styles.viewBtn} ${view === 'list' ? styles.activeView : ''}`} onClick={() => setView('list')}>
            <List size={15} />
          </button>
        </div>
        <button className={styles.aiBtn} onClick={onSummarize} disabled={aiLoading}>
          {aiLoading ? <Loader size={14} className={styles.spin} /> : <Brain size={14} />}
          Daily Summary
        </button>
        <button className={styles.aiBtn} onClick={onAIPrioritize} disabled={aiLoading}>
          {aiLoading ? <Loader size={14} className={styles.spin} /> : <Sparkles size={14} />}
          AI Prioritize
        </button>
        <button className={styles.newBtn} onClick={onNew}>
          <Plus size={16} />
          New Task
        </button>
      </div>
    </header>
  );
}
