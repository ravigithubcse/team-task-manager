import { useState, useEffect } from 'react';
import { projects as projectsApi } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Plus, Folder, Users, Trash2 } from 'lucide-react';

export default function Projects() {
  const [projectList, setProjectList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const load = () => projectsApi.list().then(r => setProjectList(r.data)).catch(console.error).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setCreating(true);
    try {
      await projectsApi.create(form);
      setShowCreate(false);
      setForm({ name: '', description: '' });
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create project');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!confirm('Delete this project and all its tasks?')) return;
    await projectsApi.delete(id);
    load();
  };

  if (loading) return <div className="loading-container"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Projects</h1>
          <p>Manage your team projects</p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} />New Project
        </button>
      </div>

      {projectList.length === 0 ? (
        <div className="empty-state">
          <Folder size={48} style={{ margin: '0 auto 16px', display: 'block', opacity: 0.4 }} />
          <h3>No projects yet</h3>
          <p>Create your first project to get started</p>
          <button className="btn-primary" style={{ marginTop: 20 }} onClick={() => setShowCreate(true)}>Create Project</button>
        </div>
      ) : (
        <div className="grid-3">
          {projectList.map(p => (
            <div key={p.id} className="project-card" onClick={() => navigate(`/projects/${p.id}`)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div>
                  <span className={`badge badge-${p.myRole === 'Admin' ? 'admin' : 'member'}`}>{p.myRole}</span>
                </div>
                {p.myRole === 'Admin' && (
                  <button className="btn-icon" onClick={e => handleDelete(e, p.id)} title="Delete project">
                    <Trash2 size={14} color="var(--accent2)" />
                  </button>
                )}
              </div>
              <h3>{p.name}</h3>
              <p style={{ marginTop: 6, marginBottom: 16 }}>{p.description || 'No description'}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--muted)' }}>
                <Users size={14} />
                <span>{p.members?.length || 0} member{p.members?.length !== 1 ? 's' : ''}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Create Project</h2>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Project Name *</label>
                <input autoFocus placeholder="My awesome project" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows={3} placeholder="What is this project about?" value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={{ resize: 'vertical' }} />
              </div>
              {error && <p className="form-error">{error}</p>}
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={creating}>{creating ? 'Creating...' : 'Create Project'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
