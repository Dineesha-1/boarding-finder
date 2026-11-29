import { Link, useNavigate } from 'react-router-dom';
import { Home, Building2, LogOut, LayoutDashboard, ShieldCheck, Heart, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Log out and go to the login page
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const link =
    'flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-brand-600 transition';

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/boardings" className="flex items-center gap-2 text-xl font-bold text-brand-600">
          <Building2 size={24} />
          Boarding Finder
        </Link>

        {/* Links */}
        <div className="flex items-center gap-5">
          <Link to="/boardings" className={link}>
            <Home size={16} /> Browse
          </Link>

          {/* Owner only */}
          {user?.role === 'owner' && (
            <Link to="/owner" className={link}>
              <LayoutDashboard size={16} /> My boardings
            </Link>
          )}
                    {/* Student only */}
          {user?.role === 'student' && (
            <Link to="/favourites" className={link}>
              <Heart size={16} /> Favourites
            </Link>
          )}

          {/* Admin only */}
                    {user?.role === 'admin' && (
            <>
              <Link to="/admin" className={link}>
                <ShieldCheck size={16} /> Boardings
              </Link>
              <Link to="/admin/users" className={link}>
                <Users size={16} /> Users
              </Link>
            </>
          )}

          {/* Logged in: name and logout. Logged out: login and register */}
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500 hidden sm:inline">
                {user.name} ({user.role})
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 text-sm bg-slate-100 hover:bg-slate-200 rounded-lg px-3 py-1.5 transition"
              >
                <LogOut size={16} /> Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className={link}>
                Login
              </Link>
              <Link
                to="/register"
                className="text-sm bg-brand-600 hover:bg-brand-700 text-white rounded-lg px-4 py-1.5 transition"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}