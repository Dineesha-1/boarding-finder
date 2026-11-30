import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Building2, Search, LogOut, LayoutDashboard, ShieldCheck, Heart, Users, Menu, X, MessageCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  // Is the mobile menu open?
  const [open, setOpen] = useState(false);

  // Log out and go to the login page
  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/login');
  };

  // Links depend on the role of the logged-in user
  const links = [{ to: '/boardings', label: 'Browse', icon: Search }];
    if (user?.role === 'student' || user?.role === 'owner') {
    links.push({ to: '/chat', label: 'Messages', icon: MessageCircle });
  }

  if (user?.role === 'student') links.push({ to: '/favourites', label: 'Favourites', icon: Heart });
  if (user?.role === 'owner') links.push({ to: '/owner', label: 'My boardings', icon: LayoutDashboard });
  if (user?.role === 'admin') {
    links.push({ to: '/admin', label: 'Boardings', icon: ShieldCheck });
    links.push({ to: '/admin/users', label: 'Users', icon: Users });
  }

  // Style for a link, highlighted when it is the current page
  const linkClass = ({ isActive }) =>
    `flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-lg transition ${
      isActive ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-100'
    }`;

  return (
    <nav className="bg-white/90 backdrop-blur border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/boardings" className="flex items-center gap-2">
          <span className="bg-gradient-to-br from-brand-500 to-indigo-700 text-white p-2 rounded-xl">
            <Building2 size={20} />
          </span>
          <span className="text-lg font-bold text-slate-800">
            Boarding<span className="text-brand-600">Finder</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className={linkClass}>
              <l.icon size={16} /> {l.label}
            </NavLink>
          ))}
        </div>

        {/* Desktop user area */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-indigo-700 text-white flex items-center justify-center font-semibold">
                  {user.name?.[0]?.toUpperCase()}
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-medium text-slate-800">{user.name}</p>
                  <p className="text-xs text-slate-400 capitalize">{user.role}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 text-sm bg-slate-100 hover:bg-slate-200 rounded-lg px-3 py-2 transition"
              >
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-brand-600 px-3 py-2">
                Login
              </Link>
              <Link
                to="/register"
                className="text-sm font-medium bg-brand-600 hover:bg-brand-700 text-white rounded-lg px-4 py-2 transition"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button className="md:hidden p-2 rounded-lg hover:bg-slate-100" onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end onClick={() => setOpen(false)} className={linkClass}>
              <l.icon size={16} /> {l.label}
            </NavLink>
          ))}
          {user ? (
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-1.5 text-sm text-red-600 px-3 py-2 rounded-lg hover:bg-red-50"
            >
              <LogOut size={16} /> Logout ({user.name})
            </button>
          ) : (
            <>
              <Link to="/login" onClick={() => setOpen(false)} className="block text-sm px-3 py-2 rounded-lg hover:bg-slate-100">
                Login
              </Link>
              <Link to="/register" onClick={() => setOpen(false)} className="block text-sm px-3 py-2 rounded-lg bg-brand-600 text-white text-center">
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}