import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../auth';

function Stat({ label, value }) {
  return <div className="stat"><div className="label">{label}</div><div className="value">{value}</div></div>;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/dashboard')
      .then(({ data }) => setData(data))
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load'));
  }, []);

  return (
    <div className="container">
      <h2>Welcome, {user.name}</h2>
      {err && <div className="error">{err}</div>}
      {!data && !err && <div>Loading...</div>}

      {data && user.role === 'admin' && (
        <div className="grid">
          <Stat label="Active employees" value={data.activeEmployees} />
          <Stat label="Present today" value={data.presentToday} />
          <Stat label="On leave today" value={data.onLeaveToday} />
          <Stat label="Pending requests" value={data.pendingRequests} />
        </div>
      )}

      {data && user.role === 'employee' && (
        <>
          <div className="grid">
            <Stat label="Today's status" value={data.today.status} />
            <Stat label="Casual balance" value={data.leaveBalance.casual} />
            <Stat label="Sick balance" value={data.leaveBalance.sick} />
          </div>
          <div className="card">
            <h3 style={{ marginTop: 0 }}>Recent requests</h3>
            {data.recentRequests.length === 0 && <div>No leave requests yet.</div>}
            {data.recentRequests.length > 0 && (
              <table>
                <thead><tr><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Status</th></tr></thead>
                <tbody>
                  {data.recentRequests.map((l) => (
                    <tr key={l._id}>
                      <td>{l.type}</td>
                      <td>{l.fromDate?.slice(0, 10)}</td>
                      <td>{l.toDate?.slice(0, 10)}</td>
                      <td>{l.days}</td>
                      <td><span className={`badge ${l.status}`}>{l.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
