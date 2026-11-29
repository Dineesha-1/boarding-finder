import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Boardings from './pages/Boardings';
import OwnerDashboard from './pages/OwnerDashboard';
import AdminBoardings from './pages/AdminBoardings';
import BoardingDetails from './pages/BoardingDetails';

export default function App() {
  return (
    <Routes>
      {/* Login and register have no navbar */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Every page below gets the navbar and footer */}
      <Route element={<Layout />}>
        <Route path="/boardings" element={<Boardings />} />
        <Route path="/boardings/:id" element={<BoardingDetails />} />

        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />

        {/* Owner only */}
        <Route
          path="/owner"
          element={
            <ProtectedRoute roles={['owner']}>
              <OwnerDashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin only */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={['admin']}>
              <AdminBoardings />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Any other address goes to the login page */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}