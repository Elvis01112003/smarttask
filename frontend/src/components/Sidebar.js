import React from 'react';
import { CheckSquare, Tag, Circle, Clock, CheckCircle, Zap } from 'lucide-react';
import styles from './Sidebar.module.css';

const statuses = [
  { value: '', label: 'All Tasks', icon: CheckSquare },
  { value: 'todo', label: 'To Do', icon: Circle },
  { value: 'in_progress', label: 'In Progress', icon: Clock },
  { value: 'done', label: 'Done', icon: CheckCircle },
];

export default function Sidebar({ tags, filter, setFilter }) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <Zap size={20} className={styles.logoIcon} />
        <span>SmartTask</span>
      </div>

      <nav className={styles.nav}>
        <p className={styles.section}>STATUS</p>
        {statuses.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            className={`${styles.navItem} ${filter.status === value && !filter.tag ? styles.active : ''}`}
            onClick={() => setFilter({ status: value, tag: '' })}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}

        {tags.length > 0 && (
          <>
            <p className={styles.section}>TAGS</p>
            {tags.map(tag => (
              <button
                key={tag}
                className={`${styles.navItem} ${filter.tag === tag ? styles.active : ''}`}
                onClick={() => setFilter({ status: '', tag })}
              >
                <Tag size={13} />
                {tag}
              </button>
            ))}
          </>
        )}
      </nav>

      <div className={styles.footer}>
        <p>Powered By ETC</p>
      </div>
    </aside>
  );
}
