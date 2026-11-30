import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Boardings from './pages/Boardings';
import OwnerDashboard from './pages/OwnerDashboard';
import AdminBoardings from './pages/AdminBoardings';
import AdminUsers from './pages/AdminUsers';
import BoardingDetails from './pages/BoardingDetails';
import Favourites from './pages/Favourites';
import Chat from './pages/Chat';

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
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute roles={['admin']}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />

        {/* Student only */}
        <Route
          path="/favourites"
          element={
            <ProtectedRoute roles={['student']}>
              <Favourites />
            </ProtectedRoute>
          }
        />

        {/* Chat: students and owners */}
        <Route
          path="/chat"
          element={
            <ProtectedRoute roles={['student', 'owner']}>
              <Chat />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* The old home page and the root address go to the boardings page */}
      <Route path="/" element={<Navigate to="/boardings" replace />} />
      <Route path="/home" element={<Navigate to="/boardings" replace />} />

      {/* Any other address goes to the boardings page */}
      <Route path="*" element={<Navigate to="/boardings" replace />} />
    </Routes>
  );
}