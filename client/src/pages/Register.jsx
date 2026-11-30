import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Building2, User, Mail, Lock, Phone, GraduationCap, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  // All form values are kept in one object
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'student',
  });
  const [error, setError] = useState('');

  // Update one field of the form when the user types
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Runs when the form is submitted
  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the page from reloading
    setError('');
    try {
      await register(form);
      navigate('/boardings'); // go to the boardings page after registering
    } catch (err) {
      // Show the message sent by the backend, or a default one
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  const field =
    'w-full border border-slate-200 rounded-xl pl-10 pr-3 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500';
  const icon = 'absolute left-3 top-1/2 -translate-y-1/2 text-slate-400';

  // The two account types the user can choose from
  const roles = [
    { value: 'student', label: 'Student', icon: GraduationCap },
    { value: 'owner', label: 'Boarding owner', icon: Home },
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
            Join hundreds of
            <br /> students and owners
          </h2>
          <p className="mt-6 text-indigo-100 max-w-sm leading-relaxed">
            Students find safe boardings near campus. Owners list their places for free and
            reach the right tenants.
          </p>
        </div>

        <p className="relative text-sm text-indigo-200">© 2026 BoardingFinder</p>
      </div>

      {/* Right side with the form */}
      <div className="flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-bold text-slate-800">Create account</h1>
          <p className="text-slate-500 mt-1 mb-6">It only takes a minute</p>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Choose the type of account */}
            <div className="grid grid-cols-2 gap-3">
              {roles.map((r) => (
                <button
                  type="button"
                  key={r.value}
                  onClick={() => setForm({ ...form, role: r.value })}
                  className={`flex flex-col items-center gap-1 py-3 rounded-xl text-sm font-medium border transition ${
                    form.role === r.value
                      ? 'bg-brand-600 text-white border-brand-600 shadow-lg shadow-brand-600/30'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-brand-500'
                  }`}
                >
                  <r.icon size={20} />
                  {r.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <User className={icon} size={18} />
              <input name="name" placeholder="Full name" value={form.name} onChange={handleChange} required className={field} />
            </div>
            <div className="relative">
              <Mail className={icon} size={18} />
              <input name="email" type="email" placeholder="Email address" value={form.email} onChange={handleChange} required className={field} />
            </div>
            <div className="relative">
              <Lock className={icon} size={18} />
              <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required className={field} />
            </div>
            <div className="relative">
              <Phone className={icon} size={18} />
              <input name="phone" placeholder="Phone number" value={form.phone} onChange={handleChange} className={field} />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-brand-600 to-indigo-700 hover:opacity-90 text-white font-semibold rounded-xl py-3 shadow-lg shadow-brand-600/30 transition"
            >
              Register
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-600 font-semibold hover:underline">
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}