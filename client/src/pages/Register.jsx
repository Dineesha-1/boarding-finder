import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Building2, User, Mail, Lock, Phone } from 'lucide-react';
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
    'w-full border border-slate-200 rounded-xl pl-10 pr-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500';
  const icon = 'absolute left-3 top-1/2 -translate-y-1/2 text-slate-400';

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-600 to-indigo-800 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8">
        {/* Logo */}
        <div className="flex flex-col items-center mb-6">
          <div className="bg-brand-100 text-brand-600 p-3 rounded-2xl mb-3">
            <Building2 size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Create account</h1>
          <p className="text-sm text-slate-500 mt-1">Join Boarding Finder today</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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

          {/* Choose the type of account */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 'student', label: 'Student' },
              { value: 'owner', label: 'Boarding owner' },
            ].map((r) => (
              <button
                type="button"
                key={r.value}
                onClick={() => setForm({ ...form, role: r.value })}
                className={`py-3 rounded-xl text-sm font-medium border transition ${
                  form.role === r.value
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-brand-500'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <button
            type="submit"
            className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl py-3 transition"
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
  );
}