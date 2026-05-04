import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { projects as projectsApi, tasks as tasksApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, ArrowLeft, Users, Trash2, UserPlus, CheckSquare, Edit2, X } from 'lucide-react';

const STATUSES = ['To Do', 'In Progress', 'Done'];
const PRIORITIES = ['Low', 'Medium', 'High'];

function TaskModal({ project, task, myRole, members, onClose, onSave }) {
  const [form, setForm] = useState(task ? {
    title: task.title, description: task.description || '', dueDate: task.dueDate || '',
    priority: task.priority, status: task.status, assignedTo: task.assignedTo || ''
  } : { title: '', description: '', dueDate: '', priority: 'Medium', status: 'To Do', assignedTo: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const isAdmin = myRole === 'Admin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...form, assignedTo: form.assignedTo || null };
      if (task) {
        await tasksApi.update(project.id, task.id, payload);
      } else {
        await tasksApi.create(project.id, payload);
      }
      onSave();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save task');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>{task ? 'Edit Task' : 'Create Task'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title *</label>
            <input autoFocus placeholder="Task title" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required disabled={!isAdmin && !!task} />
          </div>
          {isAdmin && <>
            <div className="form-group">
              <label>Description</label>
              <textarea rows={3} placeholder="Details..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={{ resize: 'vertical' }} />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Due Date</label>
                <input type="date" value={form.dueDate} onChange={e => setForm({...form, dueDate: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}>
                  {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Assign To</label>
              <select value={form.assignedTo} onChange={e => setForm({...form, assignedTo: e.target.value})}>
                <option value="">Unassigned</option>
                {members.map(m => <option key={m.userId} value={m.userId}>{m.User?.name} ({m.role})</option>)}
              </select>
            </div>
          </>}
          <div className="form-group">
            <label>Status</label>
            <select value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          {error && <p className="form-error">{error}</p>}
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : task ? 'Update Task' : 'Create Task'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddMemberModal({ project, onClose, onSave }) {
  const [form, setForm] = useState({ email: '', role: 'Member' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await projectsApi.addMember(project.id, form);
      onSave();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add member');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>Add Member</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input autoFocus type="email" placeholder="member@example.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Role</label>
            <select value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
              <option>Member</option>
              <option>Admin</option>
            </select>
          </div>
          {error && <p className="form-error">{error}</p>}
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Adding...' : 'Add Member'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('kanban');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editTask, setEditTask] = useState(null);

  const load = () => projectsApi.get(id).then(r => setProject(r.data)).catch(e => { if (e.response?.status === 403) navigate('/projects'); }).finally(() => setLoading(false));

  useEffect(() => { load(); }, [id]);

  const handleDeleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return;
    await tasksApi.delete(id, taskId);
    load();
  };

  const handleRemoveMember = async (userId) => {
    if (!confirm('Remove this member?')) return;
    await projectsApi.removeMember(id, userId);
    load();
  };

  const handleStatusChange = async (task, status) => {
    await tasksApi.update(id, task.id, { status });
    load();
  };

  if (loading) return <div className="loading-container"><div className="spinner" /></div>;
  if (!project) return null;

  const myRole = project.myRole;
  const isAdmin = myRole === 'Admin';
  const tasks = project.tasks || [];
  const members = project.members || [];

  const tasksByStatus = {
    'To Do': tasks.filter(t => t.status === 'To Do'),
    'In Progress': tasks.filter(t => t.status === 'In Progress'),
    'Done': tasks.filter(t => t.status === 'Done'),
  };

  const today = new Date().toISOString().split('T')[0];

  const TaskCard = ({ task }) => {
    const isOverdue = task.dueDate && task.dueDate < today && task.status !== 'Done';
    return (
      <div className="task-item" style={{ flexDirection: 'column', alignItems: 'flex-start', cursor: 'default', marginBottom: 8 }}>
        <div style={{ display: 'flex', width: '100%', alignItems: 'flex-start', gap: 8 }}>
          <div className="task-title" style={{ flex: 1 }}>{task.title}</div>
          <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
            <button className="btn-icon" onClick={() => { setEditTask(task); setShowTaskModal(true); }} title="Edit">
              <Edit2 size={13} />
            </button>
            {isAdmin && (
              <button className="btn-icon" onClick={() => handleDeleteTask(task.id)} title="Delete">
                <Trash2 size={13} color="var(--accent2)" />
              </button>
            )}
          </div>
        </div>
        {task.description && <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{task.description}</p>}
        <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
          {task.assignee && <span style={{ fontSize: 11, color: 'var(--muted)' }}>@{task.assignee.name}</span>}
          {task.dueDate && <span style={{ fontSize: 11, color: isOverdue ? 'var(--accent2)' : 'var(--muted)' }}>{task.dueDate}{isOverdue ? ' ⚠' : ''}</span>}
        </div>
        {tab === 'list' && isAdmin && (
          <div style={{ marginTop: 8 }}>
            <select value={task.status} onChange={e => handleStatusChange(task, e.target.value)} style={{ fontSize: 12, padding: '3px 8px', width: 'auto' }}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <button className="btn-icon" onClick={() => navigate('/projects')} style={{ marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--muted)', fontSize: 14 }}>
            <ArrowLeft size={16} /> Back to Projects
          </button>
          <h1>{project.name}</h1>
          <p>{project.description}</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {isAdmin && (
            <>
              <button className="btn-secondary" onClick={() => setShowMemberModal(true)}>
                <UserPlus size={15} style={{ marginRight: 6, verticalAlign: 'middle' }} />Add Member
              </button>
              <button className="btn-primary" onClick={() => { setEditTask(null); setShowTaskModal(true); }}>
                <Plus size={15} style={{ marginRight: 6, verticalAlign: 'middle' }} />New Task
              </button>
            </>
          )}
        </div>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === 'kanban' ? 'active' : ''}`} onClick={() => setTab('kanban')}>Kanban</button>
        <button className={`tab ${tab === 'list' ? 'active' : ''}`} onClick={() => setTab('list')}>List</button>
        <button className={`tab ${tab === 'members' ? 'active' : ''}`} onClick={() => setTab('members')}>
          <Users size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />Members ({members.length})
        </button>
      </div>

      {tab === 'kanban' && (
        <div className="kanban">
          {STATUSES.map(status => (
            <div key={status} className="kanban-col">
              <h3>
                <span className={`badge badge-${status.replace(' ','').toLowerCase()}`} style={{ width: 8, height: 8, padding: 0, borderRadius: '50%', display: 'inline-block' }} />
                {status} <span className="count">{tasksByStatus[status].length}</span>
              </h3>
              {tasksByStatus[status].map(task => <TaskCard key={task.id} task={task} />)}
              {tasksByStatus[status].length === 0 && <p style={{ fontSize: 13, color: 'var(--muted)', textAlign: 'center', marginTop: 20 }}>No tasks</p>}
            </div>
          ))}
        </div>
      )}

      {tab === 'list' && (
        <div>
          {tasks.length === 0 ? (
            <div className="empty-state">
              <CheckSquare size={40} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.3 }} />
              <h3>No tasks yet</h3>
              {isAdmin && <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => setShowTaskModal(true)}>Create Task</button>}
            </div>
          ) : (
            <div className="task-list">
              {tasks.map(task => <TaskCard key={task.id} task={task} />)}
            </div>
          )}
        </div>
      )}

      {tab === 'members' && (
        <div className="card">
          <table className="members-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {members.map(m => (
                <tr key={m.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="user-avatar" style={{ width: 30, height: 30, fontSize: 12 }}>{m.User?.name?.[0]?.toUpperCase()}</div>
                      {m.User?.name}
                    </div>
                  </td>
                  <td style={{ color: 'var(--muted)' }}>{m.User?.email}</td>
                  <td><span className={`badge badge-${m.role.toLowerCase()}`}>{m.role}</span></td>
                  {isAdmin && (
                    <td>
                      {m.userId !== user.id && (
                        <button className="btn-danger btn-sm" onClick={() => handleRemoveMember(m.userId)}>Remove</button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showTaskModal && (
        <TaskModal
          project={project}
          task={editTask}
          myRole={myRole}
          members={members}
          onClose={() => { setShowTaskModal(false); setEditTask(null); }}
          onSave={() => { setShowTaskModal(false); setEditTask(null); load(); }}
        />
      )}
      {showMemberModal && (
        <AddMemberModal
          project={project}
          onClose={() => setShowMemberModal(false)}
          onSave={() => { setShowMemberModal(false); load(); }}
        />
      )}
    </div>
  );
}
