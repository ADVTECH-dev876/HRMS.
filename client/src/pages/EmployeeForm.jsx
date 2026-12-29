import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';

export default function EmployeeForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const nav = useNavigate();
  const [depts, setDepts] = useState([]);
  const [form, setForm] = useState({
    empCode: '', name: '', email: '', password: '', role: 'employee',
    departmentId: '', designation: '', joinDate: '', isActive: true,
  });
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/departments').then(({ data }) => setDepts(data)).catch(() => {});
    if (isEdit) {
      api.get(`/employees/${id}`).then(({ data }) => {
        setForm({
          empCode: data.empCode, name: data.name, email: data.email, password: '',
          role: data.role, departmentId: data.departmentId || '',
          designation: data.designation || '',
          joinDate: data.joinDate ? data.joinDate.slice(0, 10) : '',
          isActive: data.isActive,
        });
      }).catch((e) => setErr(e.response?.data?.message || 'Failed to load'));
    }
  }, [id]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const payload = { ...form };
      if (isEdit) {
        if (!payload.password) delete payload.password;
        delete payload.empCode;
        await api.put(`/employees/${id}`, payload);
      } else {
        await api.post('/employees', payload);
      }
      nav('/employees');
    } catch (e) {
      setErr(e.response?.data?.message || 'Failed to save');
    }
  };

  return (
    <div className="container" style={{ maxWidth: 600 }}>
      <h2>{isEdit ? 'Edit Employee' : 'Add Employee'}</h2>
      <form className="card" onSubmit={submit} style={{ display: 'grid', gap: 10 }}>
        {!isEdit && (
          <label>Employee Code
            <input value={form.empCode} onChange={set('empCode')} required style={{ width: '100%' }} />
          </label>
        )}
        <label>Name
          <input value={form.name} onChange={set('name')} required style={{ width: '100%' }} />
        </label>
        <label>Email
          <input type="email" value={form.email} onChange={set('email')} required style={{ width: '100%' }} />
        </label>
        <label>{isEdit ? 'New password (leave blank to keep)' : 'Password'}
          <input type="password" value={form.password} onChange={set('password')} required={!isEdit} style={{ width: '100%' }} />
        </label>
        <label>Role
          <select value={form.role} onChange={set('role')} style={{ width: '100%' }}>
            <option value="employee">Employee</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <label>Department
          <select value={form.departmentId} onChange={set('departmentId')} style={{ width: '100%' }}>
            <option value="">— None —</option>
            {depts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
        <label>Designation
          <input value={form.designation} onChange={set('designation')} style={{ width: '100%' }} />
        </label>
        <label>Join Date
          <input type="date" value={form.joinDate} onChange={set('joinDate')} style={{ width: '100%' }} />
        </label>
        {err && <div className="error">{err}</div>}
        <div className="row">
          <button className="btn">Save</button>
          <button type="button" className="btn secondary" onClick={() => nav('/employees')}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
