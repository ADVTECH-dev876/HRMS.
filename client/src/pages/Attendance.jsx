import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../auth';

export default function Attendance() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const load = async () => {
    try {
      const { data } = await api.get('/attendance');
      setList(data);
    } catch (e) { setErr(e.response?.data?.message || 'Failed to load'); }
  };
  useEffect(() => { load(); }, []);

  const checkIn = async () => {
    setMsg(''); setErr('');
    try { await api.post('/attendance/check-in'); setMsg('Checked in.'); load(); }
    catch (e) { setErr(e.response?.data?.message || 'Failed'); }
  };
  const checkOut = async () => {
    setMsg(''); setErr('');
    try { await api.post('/attendance/check-out'); setMsg('Checked out.'); load(); }
    catch (e) { setErr(e.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="container">
      <h2>Attendance</h2>
      {user.role === 'employee' && (
        <div className="card row">
          <button className="btn" onClick={checkIn}>Check In</button>
          <button className="btn secondary" onClick={checkOut}>Check Out</button>
          {msg && <span style={{ color: '#16a34a' }}>{msg}</span>}
        </div>
      )}
      {err && <div className="error">{err}</div>}
      <table>
        <thead>
          <tr><th>Date</th><th>Employee</th><th>Check In</th><th>Check Out</th></tr>
        </thead>
        <tbody>
          {list.map((a) => (
            <tr key={a._id}>
              <td>{a.date}</td>
              <td>{a.userId?.name || a.userId}</td>
              <td>{a.checkIn ? new Date(a.checkIn).toLocaleString() : '—'}</td>
              <td>{a.checkOut ? new Date(a.checkOut).toLocaleString() : '—'}</td>
            </tr>
          ))}
          {list.length === 0 && <tr><td colSpan="4" style={{ textAlign: 'center', color: '#6b7280' }}>No records</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
