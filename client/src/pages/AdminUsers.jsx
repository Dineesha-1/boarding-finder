import { useState, useEffect } from 'react';
import axios from 'axios';
import { Trash2, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API = 'http://localhost:5000/api/admin/users';

// Colors for the role badges
const roleStyle = {
  student: 'bg-blue-100 text-blue-700',
  owner: 'bg-yellow-100 text-yellow-700',
  admin: 'bg-purple-100 text-purple-700',
};

export default function AdminUsers() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState('');

  // Send the login token with every request
  const authHeader = { headers: { Authorization: `Bearer ${user.token}` } };

  // Load all users from the backend
  const load = async () => {
    const res = await axios.get(API, authHeader);
    setUsers(res.data);
  };

  useEffect(() => {
    load();
  }, []);

  // Delete one user after the admin confirms
  const remove = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await axios.delete(`${API}/${id}`, authHeader);
      setMessage('');
      load();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not delete user');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-brand-100 text-brand-600 p-2 rounded-xl">
          <Users size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Manage Users</h1>
          <p className="text-sm text-slate-500">{users.length} users</p>
        </div>
      </div>

      {message && (
        <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">{message}</div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">{u.phone}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-3 py-1 rounded-full ${roleStyle[u.role]}`}>{u.role}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  {u._id !== user._id && (
                    <button onClick={() => remove(u._id)} className="text-red-500 hover:text-red-700">
                      <Trash2 size={16} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}