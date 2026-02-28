import React, { useState, useEffect } from 'react';
import { X, Plus, Sparkles, Loader, Check } from 'lucide-react';
import { createTask, updateTask, aiSuggest } from '../utils/api';
import styles from './TaskModal.module.css';

const PRIORITIES = ['low', 'medium', 'high'];

export default function TaskModal({ task, tags, onClose }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    due_date: '',
    tags: [],
  });
  const [tagInput, setTagInput] = useState('');
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'medium',
        due_date: task.due_date ? task.due_date.slice(0, 10) : '',
        tags: task.tags || [],
      });
    }
  }, [task]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !form.tags.includes(t)) set('tags', [...form.tags, t]);
    setTagInput('');
  };

  const removeTag = (tag) => set('tags', form.tags.filter(t => t !== tag));

  const handleSubmit = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      if (task) {
        await updateTask(task.id, form);
      } else {
        await createTask(form);
      }
      onClose();
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  const handleAISuggest = async () => {
    if (!form.title) return;
    setAiLoading(true);
    try {
      const res = await aiSuggest({ title: form.title, description: form.description });
      setAiSuggestions(res.data);
    } catch (e) { console.error(e); }
    setAiLoading(false);
  };

  const applySubtask = (subtask) => {
    const desc = form.description ? form.description + '\n• ' + subtask : '• ' + subtask;
    set('description', desc);
  };

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2>{task ? 'Edit Task' : 'New Task'}</h2>
          <button className={styles.closeBtn} onClick={onClose}><X size={18} /></button>
        </div>

        <div className={styles.body}>
          <div className={styles.left}>
            <div className={styles.field}>
              <label>Title *</label>
              <input
                className={styles.input}
                placeholder="What needs to be done?"
                value={form.title}
                onChange={e => set('title', e.target.value)}
                autoFocus
              />
            </div>

            <div className={styles.field}>
              <label>Description</label>
              <textarea
                className={styles.textarea}
                placeholder="Add details, notes, or steps..."
                value={form.description}
                onChange={e => set('description', e.target.value)}
                rows={5}
              />
            </div>

            <div className={styles.row}>
              <div className={styles.field}>
                <label>Priority</label>
                <div className={styles.priorities}>
                  {PRIORITIES.map(p => (
                    <button
                      key={p}
                      className={`${styles.priorityBtn} ${form.priority === p ? styles[p] : ''}`}
                      onClick={() => set('priority', p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.field}>
                <label>Due Date</label>
                <input
                  type="date"
                  className={styles.input}
                  value={form.due_date}
                  onChange={e => set('due_date', e.target.value)}
                />
              </div>
            </div>

            <div className={styles.field}>
              <label>Tags</label>
              <div className={styles.tagRow}>
                <input
                  className={styles.input}
                  placeholder="Add tag..."
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  list="tag-suggestions"
                />
                <datalist id="tag-suggestions">
                  {tags.map(t => <option key={t} value={t} />)}
                </datalist>
                <button className={styles.addTagBtn} onClick={addTag}><Plus size={14} /></button>
              </div>
              {form.tags.length > 0 && (
                <div className={styles.tags}>
                  {form.tags.map(t => (
                    <span key={t} className={styles.tag}>
                      {t}
                      <button onClick={() => removeTag(t)}>×</button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* AI Panel */}
          <div className={styles.aiPanel}>
            <div className={styles.aiHeader}>
              <Sparkles size={14} className={styles.aiIcon} />
              <span>AI Assistant</span>
            </div>
            <p className={styles.aiHint}>Get smart suggestions for this task</p>
            <button
              className={styles.aiBtn}
              onClick={handleAISuggest}
              disabled={!form.title || aiLoading}
            >
              {aiLoading ? <Loader size={13} className={styles.spin} /> : <Sparkles size={13} />}
              {aiLoading ? 'Analyzing...' : 'Get Suggestions'}
            </button>

            {aiSuggestions && (
              <div className={styles.suggestions}>
                <p className={styles.suggLabel}>⏱ {aiSuggestions.estimated_time}</p>

                <p className={styles.suggSection}>Subtasks</p>
                {aiSuggestions.subtasks?.map((s, i) => (
                  <button key={i} className={styles.suggItem} onClick={() => applySubtask(s)}>
                    <Plus size={11} /> {s}
                  </button>
                ))}

                {aiSuggestions.tips?.length > 0 && (
                  <>
                    <p className={styles.suggSection}>Tips</p>
                    {aiSuggestions.tips.map((tip, i) => (
                      <p key={i} className={styles.tip}>💡 {tip}</p>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <div className={styles.footer}>
          <button className={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button className={styles.saveBtn} onClick={handleSubmit} disabled={!form.title || saving}>
            {saving ? <Loader size={14} className={styles.spin} /> : <Check size={14} />}
            {task ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </div>
    </div>
  );
}
