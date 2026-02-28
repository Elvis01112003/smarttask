import React, { useState, useEffect, useCallback } from 'react';
import { getTasks, getTags, deleteTask, updateTask, aiPrioritize, aiSummarize } from './utils/api';
import TaskBoard from './components/TaskBoard';
import TaskModal from './components/TaskModal';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import AISummary from './components/AISummary';
import styles from './App.module.css';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [tags, setTags] = useState([]);
  const [filter, setFilter] = useState({ status: '', tag: '' });
  const [editingTask, setEditingTask] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [view, setView] = useState('board'); // board | list

  const fetchTasks = useCallback(async () => {
    try {
      const res = await getTasks(filter);
      setTasks(res.data);
    } catch (e) { console.error(e); }
  }, [filter]);

  const fetchTags = useCallback(async () => {
    try {
      const res = await getTags();
      setTags(res.data);
    } catch (e) { console.error(e); }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);
  useEffect(() => { fetchTags(); }, [fetchTags]);

  const handleDelete = async (id) => {
    await deleteTask(id);
    fetchTasks();
  };

  const handleStatusChange = async (id, status) => {
    await updateTask(id, { status });
    fetchTasks();
  };

  const handleAIPrioritize = async () => {
    setAiLoading(true);
    try {
      await aiPrioritize();
      await fetchTasks();
    } catch (e) { console.error(e); }
    setAiLoading(false);
  };

  const handleSummarize = async () => {
    setAiLoading(true);
    try {
      const res = await aiSummarize();
      setSummary(res.data);
    } catch (e) { console.error(e); }
    setAiLoading(false);
  };

  const openCreate = () => { setEditingTask(null); setShowModal(true); };
  const openEdit = (task) => { setEditingTask(task); setShowModal(true); };

  const onModalClose = () => {
    setShowModal(false);
    setEditingTask(null);
    fetchTasks();
    fetchTags();
  };

  return (
    <div className={styles.app}>
      <Sidebar tags={tags} filter={filter} setFilter={setFilter} />
      <div className={styles.main}>
        <Header
          onNew={openCreate}
          onAIPrioritize={handleAIPrioritize}
          onSummarize={handleSummarize}
          aiLoading={aiLoading}
          taskCount={tasks.length}
          view={view}
          setView={setView}
        />
        {summary && <AISummary summary={summary} onClose={() => setSummary(null)} />}
        <TaskBoard
          tasks={tasks}
          view={view}
          onEdit={openEdit}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
        />
      </div>
      {showModal && (
        <TaskModal
          task={editingTask}
          tags={tags}
          onClose={onModalClose}
        />
      )}
    </div>
  );
}
