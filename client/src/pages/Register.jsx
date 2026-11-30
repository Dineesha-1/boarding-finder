import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Building2, Mail, Lock, ShieldCheck, Star, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  // Form values and error message are kept in state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Runs when the form is submitted
  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the page from reloading
    setError('');
    try {
      await login(email, password);
      navigate('/boardings'); // go to the boardings page after login
    } catch (err) {
      // Show the message sent by the backend, or a default one
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  const field =
    'w-full border border-slate-200 rounded-xl pl-10 pr-3 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500';

  // Points shown on the left panel
  const points = [
    { icon: ShieldCheck, text: 'Admin verified boardings' },
    { icon: Star, text: 'Real reviews from students' },
    { icon: MapPin, text: 'See the exact location on a map' },
  ];

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left panel with the photo (hidden on small screens) */}
      <div
        className="relative hidden lg:flex flex-col justify-between p-12 text-white bg-cover bg-center"
        style={{ backgroundImage: "url('/hero.jpg')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/90 via-indigo-800/80 to-slate-900/85" />

        <Link to="/boardings" className="relative flex items-center gap-2 text-xl font-bold">
          <span className="bg-white/20 p-2 rounded-xl">
            <Building2 size={22} />
          </span>
          BoardingFinder
        </Link>

        <div className="relative">
          <h2 className="text-4xl font-bold leading-tight">
            Your next home
            <br /> is just a few clicks away
          </h2>
          <ul className="mt-8 space-y-4">
            {points.map((p) => (
              <li key={p.text} className="flex items-center gap-3 text-indigo-100">
                <span className="bg-white/15 p-2 rounded-lg">
                  <p.icon size={18} />
                </span>
                {p.text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-indigo-200">© 2026 BoardingFinder</p>
      </div>

      {/* Right side with the form */}
      <div className="flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-bold text-slate-800">Welcome back</h1>
          <p className="text-slate-500 mt-1 mb-8">Sign in to continue to BoardingFinder</p>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={field}
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={field}
              />
            </div>
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-brand-600 to-indigo-700 hover:opacity-90 text-white font-semibold rounded-xl py-3 shadow-lg shadow-brand-600/30 transition"
            >
              Login
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-8">
            No account?{' '}
            <Link to="/register" className="text-brand-600 font-semibold hover:underline">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}