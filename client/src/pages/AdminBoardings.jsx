import { useState, useEffect } from 'react';
import axios from 'axios';
import { Check, X, Phone, Mail, User, MapPin, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API = 'http://localhost:5000/api/admin/boardings';

export default function AdminBoardings() {
  const { user } = useAuth();
  const [boardings, setBoardings] = useState([]);

  // Send the login token with every request
  const authHeader = { headers: { Authorization: `Bearer ${user.token}` } };

  // Load boardings that are waiting for review
  const load = async () => {
    const res = await axios.get(`${API}/pending`, authHeader);
    setBoardings(res.data);
  };

  useEffect(() => {
    load();
  }, []);

  // Approve a boarding, then reload the list
  const approve = async (id) => {
    await axios.patch(`${API}/${id}/approve`, {}, authHeader);
    load();
  };

  // Reject a boarding with a reason typed by the admin
  const reject = async (id) => {
    const reason = window.prompt('Reason for rejection?');
    if (reason === null) return; // admin pressed Cancel
    await axios.patch(`${API}/${id}/reject`, { reason }, authHeader);
    load();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-brand-100 text-brand-600 p-2 rounded-xl">
          <ShieldCheck size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Pending Boardings</h1>
          <p className="text-sm text-slate-500">{boardings.length} waiting for review</p>
        </div>
      </div>

      {boardings.length === 0 && (
        <p className="text-slate-500 bg-white rounded-2xl border border-slate-100 p-10 text-center">
          No boardings are waiting for review.
        </p>
      )}

      <div className="space-y-4">
        {boardings.map((b) => (
          <div key={b._id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-800">{b.title}</h3>
                <p className="flex items-center gap-1 text-sm text-slate-500 mt-1">
                  <MapPin size={14} /> {b.address}
                </p>
                <p className="text-brand-600 font-bold mt-2">Rs. {b.price} / month</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => approve(b._id)}
                  className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded-xl px-4 py-2 transition"
                >
                  <Check size={16} /> Approve
                </button>
                <button
                  onClick={() => reject(b._id)}
                  className="flex items-center gap-1 bg-red-50 text-red-600 hover:bg-red-100 text-sm rounded-xl px-4 py-2 transition"
                >
                  <X size={16} /> Reject
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-3 text-xs">
              <span className="bg-slate-100 px-3 py-1 rounded-full">For: {b.gender}</span>
              <span className="bg-slate-100 px-3 py-1 rounded-full">Rooms: {b.rooms}</span>
              {b.facilities?.map((f) => (
                <span key={f} className="bg-brand-50 text-brand-700 px-3 py-1 rounded-full">
                  {f}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-5 mt-4 pt-4 border-t border-slate-100 text-sm text-slate-600">
              <span className="flex items-center gap-1">
                <User size={14} className="text-slate-400" /> {b.owner?.name}
              </span>
              <span className="flex items-center gap-1">
                <Mail size={14} className="text-slate-400" /> {b.owner?.email}
              </span>
              <span className="flex items-center gap-1">
                <Phone size={14} className="text-slate-400" /> {b.owner?.phone}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}