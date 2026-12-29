import { Routes, Route, Navigate, NavLink, Link } from 'react-router-dom';
import { useAuth } from './auth';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import EmployeeForm from './pages/EmployeeForm';
import Attendance from './pages/Attendance';
import Leaves from './pages/Leaves';
import LeaveApprovals from './pages/LeaveApprovals';

function Protected({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

function Nav() {
  const { user, logout } = useAuth();
  if (!user) return null;
  return (
    <nav className="nav">
      <div className="container">
        <Link to="/dashboard"><strong>HRMS</strong></Link>
        <NavLink to="/dashboard">Dashboard</NavLink>
        {user.role === 'admin' && <NavLink to="/employees">Employees</NavLink>}
        <NavLink to="/attendance">Attendance</NavLink>
        <NavLink to="/leaves">Leaves</NavLink>
        {user.role === 'admin' && <NavLink to="/approvals">Approvals</NavLink>}
        <span className="spacer" />
        <span style={{ color: '#9ca3af', fontSize: 13 }}>{user.name} ({user.role})</span>
        <button className="btn secondary" onClick={logout}>Logout</button>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <>
      <Nav />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
        <Route path="/employees" element={<Protected roles={['admin']}><Employees /></Protected>} />
        <Route path="/employees/new" element={<Protected roles={['admin']}><EmployeeForm /></Protected>} />
        <Route path="/employees/:id" element={<Protected roles={['admin']}><EmployeeForm /></Protected>} />
        <Route path="/attendance" element={<Protected><Attendance /></Protected>} />
        <Route path="/leaves" element={<Protected><Leaves /></Protected>} />
        <Route path="/approvals" element={<Protected roles={['admin']}><LeaveApprovals /></Protected>} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  );
}
