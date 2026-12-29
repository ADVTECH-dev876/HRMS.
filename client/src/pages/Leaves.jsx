import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../auth';

export default function Leaves() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ type: 'casual', fromDate: '', toDate: '', reason: '' });
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const load = async () => {
    try {
      const { data } = await api.get('/leaves');
      setList(data);
    } catch (e) { setErr(e.response?.data?.message || 'Failed'); }
  };
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setMsg('');
    try {
      await api.post('/leaves', form);
      setMsg('Leave applied.');
      setForm({ type: 'casual', fromDate: '', toDate: '', reason: '' });
      load();
    } catch (e) { setErr(e.response?.data?.message || 'Failed'); }
  };

  const cancel = async (id) => {
    if (!confirm('Cancel this request?')) return;
    try { await api.patch(`/leaves/${id}`, { action: 'cancel' }); load(); }
    catch (e) { setErr(e.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="container">
      <h2>Leaves</h2>

      {user.role === 'employee' && (
        <form className="card" onSubmit={submit} style={{ display: 'grid', gap: 10 }}>
          <h3 style={{ marginTop: 0 }}>Apply for leave</h3>
          <div className="row">
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="casual">Casual</option>
              <option value="sick">Sick</option>
            </select>
            <input type="date" value={form.fromDate} onChange={(e) => setForm({ ...form, fromDate: e.target.value })} required />
            <input type="date" value={form.toDate} onChange={(e) => setForm({ ...form, toDate: e.target.value })} required />
          </div>
          <input placeholder="Reason (optional)" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
          <div className="row">
            <button className="btn">Apply</button>
            {msg && <span style={{ color: '#16a34a' }}>{msg}</span>}
          </div>
        </form>
      )}

      {err && <div className="error">{err}</div>}

      <table>
        <thead>
          <tr><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Status</th><th>Reason</th><th></th></tr>
        </thead>
        <tbody>
          {list.map((l) => (
            <tr key={l._id}>
              <td>{l.type}</td>
              <td>{l.fromDate?.slice(0, 10)}</td>
              <td>{l.toDate?.slice(0, 10)}</td>
              <td>{l.days}</td>
              <td><span className={`badge ${l.status}`}>{l.status}</span></td>
              <td>{l.reason || '—'}</td>
              <td>
                {user.role === 'employee' && l.status === 'pending' && (
                  <button className="btn danger" onClick={() => cancel(l._id)}>Cancel</button>
                )}
              </td>
            </tr>
          ))}
          {list.length === 0 && <tr><td colSpan="7" style={{ textAlign: 'center', color: '#6b7280' }}>No requests</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
