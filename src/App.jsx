import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Catalog from './pages/Catalog';
import SubmitRequest from './pages/SubmitRequest';
import Requests from './pages/Requests';
import Approvals from './pages/Approvals';
import Return from './pages/Return';
import Notifications from './pages/Notifications';
import ItemDetail from './pages/ItemDetail';
import Users from './pages/Users';
import Reports from './pages/Reports';
import { useDatabase } from './context/DatabaseContext';

const ProtectedRoute = ({ children }) => {
  const { currentUser } = useDatabase();
  if (!currentUser) return <Navigate to="/login" replace />;
  return children;
};

const ApproverRoute = ({ children }) => {
  const { currentUser } = useDatabase();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (!['university_admin', 'dept_head'].includes(currentUser.role)) return <Navigate to="/dashboard" replace />;
  return children;
};

const AdminRoute = ({ children }) => {
  const { currentUser } = useDatabase();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role !== 'university_admin') return <Navigate to="/dashboard" replace />;
  return children;
};

const BorrowerRoute = ({ children }) => {
  const { currentUser } = useDatabase();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role === 'university_admin') return <Navigate to="/catalog" replace />;
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="catalog" element={<Catalog />} />
          <Route path="catalog/item/:itemId" element={<ItemDetail />} />
          <Route
            path="submit-request/:itemId"
            element={
              <BorrowerRoute>
                <SubmitRequest />
              </BorrowerRoute>
            }
          />
          <Route path="requests" element={<Requests />} />
          <Route path="notifications" element={<Notifications />} />

          <Route
            path="approvals"
            element={
              <ApproverRoute>
                <Approvals />
              </ApproverRoute>
            }
          />

          <Route
            path="return"
            element={
              <AdminRoute>
                <Return />
              </AdminRoute>
            }
          />

          <Route
            path="users"
            element={
              <AdminRoute>
                <Users />
              </AdminRoute>
            }
          />

          <Route
            path="reports"
            element={
              <AdminRoute>
                <Reports />
              </AdminRoute>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
