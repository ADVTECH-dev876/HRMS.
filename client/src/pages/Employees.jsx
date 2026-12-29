import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function Employees() {
  const [list, setList] = useState([]);
  const [depts, setDepts] = useState([]);
  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (departmentId) params.departmentId = departmentId;
      const { data } = await api.get('/employees', { params });
      setList(data);
    } catch (e) {
      setErr(e.response?.data?.message || 'Failed to load');
    }
  };

  useEffect(() => { api.get('/departments').then(({ data }) => setDepts(data)).catch(() => {}); }, []);
  useEffect(() => { load(); }, [search, departmentId]);

  const deactivate = async (id) => {
    if (!confirm('Deactivate this employee?')) return;
    await api.put(`/employees/${id}`, { isActive: false });
    load();
  };
  const reactivate = async (id) => {
    await api.put(`/employees/${id}`, { isActive: true });
    load();
  };

  return (
    <div className="container">
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>Employees</h2>
        <Link className="btn" to="/employees/new">+ Add Employee</Link>
      </div>

      <div className="card row">
        <input placeholder="Search name / code / email" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
          <option value="">All departments</option>
          {depts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>

      {err && <div className="error">{err}</div>}

      <table>
        <thead>
          <tr><th>Code</th><th>Name</th><th>Email</th><th>Dept</th><th>Role</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          {list.map((e) => (
            <tr key={e.id}>
              <td>{e.empCode}</td>
              <td>{e.name}</td>
              <td>{e.email}</td>
              <td>{depts.find((d) => d.id === e.departmentId)?.name || '—'}</td>
              <td>{e.role}</td>
              <td>{e.isActive ? 'Active' : 'Inactive'}</td>
              <td className="row" style={{ gap: 6 }}>
                <Link className="btn secondary" to={`/employees/${e.id}`}>Edit</Link>
                {e.isActive
                  ? <button className="btn danger" onClick={() => deactivate(e.id)}>Deactivate</button>
                  : <button className="btn success" onClick={() => reactivate(e.id)}>Activate</button>}
              </td>
            </tr>
          ))}
          {list.length === 0 && (
            <tr><td colSpan="7" style={{ textAlign: 'center', color: '#6b7280' }}>No employees</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
