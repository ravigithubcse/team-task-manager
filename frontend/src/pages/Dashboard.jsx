import { useState, useEffect } from 'react';
import { dashboard } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { CheckCircle, Clock, AlertTriangle, ListTodo } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const STATUS_COLORS = { 'To Do': '#7a8299', 'In Progress': '#ffb632', 'Done': '#43e97b' };

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboard.get().then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-container"><div className="spinner" /></div>;
  if (!data) return <p>Failed to load dashboard.</p>;

  const statusData = Object.entries(data.byStatus).map(([name, value]) => ({ name, value }));
  const userData = Object.entries(data.byUser).map(([name, value]) => ({ name, value }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back, {user?.name} 👋</p>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 28 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(108,99,255,0.15)' }}>
            <ListTodo size={20} color="var(--accent)" />
          </div>
          <div className="stat-value">{data.total}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(255,182,50,0.15)' }}>
            <Clock size={20} color="#ffb632" />
          </div>
          <div className="stat-value">{data.byStatus['In Progress'] || 0}</div>
          <div className="stat-label">In Progress</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(67,233,123,0.15)' }}>
            <CheckCircle size={20} color="var(--accent3)" />
          </div>
          <div className="stat-value">{data.byStatus['Done'] || 0}</div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(255,101,132,0.15)' }}>
            <AlertTriangle size={20} color="var(--accent2)" />
          </div>
          <div className="stat-value" style={{ color: data.overdue > 0 ? 'var(--accent2)' : undefined }}>{data.overdue}</div>
          <div className="stat-label">Overdue</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 28 }}>
        <div className="card">
          <h3 style={{ marginBottom: 20, fontSize: 16 }}>Tasks by Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={statusData} barSize={40}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} allowDecimals={false} />
              <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' }} />
              <Bar dataKey="value" radius={[6,6,0,0]}>
                {statusData.map((entry, i) => <Cell key={i} fill={STATUS_COLORS[entry.name] || 'var(--accent)'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 20, fontSize: 16 }}>Tasks by User</h3>
          {userData.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: 14 }}>No assigned tasks yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={userData} barSize={32} layout="vertical">
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} width={80} />
                <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' }} />
                <Bar dataKey="value" fill="var(--accent)" radius={[0,6,6,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {data.tasks?.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: 16, fontSize: 16 }}>Recent Tasks</h3>
          <div className="task-list">
            {data.tasks.map(task => {
              const today = new Date().toISOString().split('T')[0];
              const isOverdue = task.dueDate && task.dueDate < today && task.status !== 'Done';
              return (
                <div key={task.id} className={`task-item ${task.status === 'Done' ? 'done' : ''}`}>
                  <div className="task-title">{task.title}</div>
                  <div className="task-meta">
                    {task.assignee && <span style={{ fontSize: 12, color: 'var(--muted)' }}>@{task.assignee.name}</span>}
                    <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
                    <span className={`badge badge-${task.status.replace(' ', '').toLowerCase()}`}>{task.status}</span>
                    {task.dueDate && <span className={`task-date ${isOverdue ? 'overdue' : ''}`}>{task.dueDate}{isOverdue ? ' ⚠' : ''}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
