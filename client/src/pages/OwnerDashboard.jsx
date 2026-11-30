import { useState, useEffect } from 'react';
import axios from 'axios';
import { Pencil, Trash2, ImagePlus, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API = 'http://localhost:5000/api/boardings';

// Empty form values (used for adding and after saving)
const emptyForm = {
  title: '',
  description: '',
  price: '',
  address: '',
  gender: 'any',
  rooms: 1,
  distanceToUni: '',
  facilities: '',
  lat: '',
  lng: '',
};

// Colors for the status badges
const statusStyle = {
  pending: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  accepted: 'bg-green-100 text-green-700',
};

export default function OwnerDashboard() {
  const { user } = useAuth();

  const [boardings, setBoardings] = useState([]);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState(emptyForm);
  // The id of the boarding being edited (null means we are adding a new one)
  const [editingId, setEditingId] = useState(null);
  // Inquiries sent by students
  const [inquiries, setInquiries] = useState([]);

  // Send the login token with every request
  const authHeader = { headers: { Authorization: `Bearer ${user.token}` } };

  // Load this owner's boardings from the backend
  const loadBoardings = async () => {
    const res = await axios.get(`${API}/mine`, authHeader);
    setBoardings(res.data);
  };

  // Load the inquiries for this owner's boardings
  const loadInquiries = async () => {
    const res = await axios.get('http://localhost:5000/api/inquiries/owner', authHeader);
    setInquiries(res.data);
  };

  // Accept or reject an inquiry
  const answerInquiry = async (id, status) => {
    await axios.patch(`http://localhost:5000/api/inquiries/${id}`, { status }, authHeader);
    loadInquiries();
  };

  useEffect(() => {
    loadBoardings();
    loadInquiries();
  }, []);

  // Update one form field when the user types
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Fill the form with a boarding's values so it can be edited
  const startEdit = (b) => {
    setEditingId(b._id);
    setMessage('');
    setForm({
      title: b.title,
      description: b.description || '',
      price: b.price,
      address: b.address,
      gender: b.gender,
      rooms: b.rooms,
      distanceToUni: b.distanceToUni || '',
      facilities: (b.facilities || []).join(', '),
      lat: b.lat || '',
      lng: b.lng || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Leave edit mode and clear the form
  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  // Add a new boarding, or save changes to the one being edited
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    const data = {
      ...form,
      price: Number(form.price),
      rooms: Number(form.rooms),
      distanceToUni: form.distanceToUni ? Number(form.distanceToUni) : undefined,
      lat: form.lat ? Number(form.lat) : undefined,
      lng: form.lng ? Number(form.lng) : undefined,
      // "WiFi, Meals" becomes ['WiFi', 'Meals']
      facilities: form.facilities
        .split(',')
        .map((f) => f.trim())
        .filter((f) => f),
    };
    try {
      if (editingId) {
        await axios.put(`${API}/${editingId}`, data, authHeader);
        setMessage('Boarding updated. It is waiting for admin approval again.');
      } else {
        await axios.post(API, data, authHeader);
        setMessage('Boarding added. It is waiting for admin approval.');
      }
      setEditingId(null);
      setForm(emptyForm);
      loadBoardings();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not save boarding');
    }
  };

  // Delete one of the owner's boardings
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this boarding?')) return;
    await axios.delete(`${API}/${id}`, authHeader);
    loadBoardings();
  };

  // Upload photos for one boarding
  const handleUpload = async (id, files) => {
    if (!files || files.length === 0) return;
    const data = new FormData();
    for (const file of files) data.append('images', file);
    try {
      await axios.post(`${API}/${id}/images`, data, authHeader);
      setMessage('Photos uploaded.');
      loadBoardings();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Upload failed');
    }
  };

  const field =
    'w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500';

  return (
        <div>
      {/* Banner with its own photo */}
      <section
        className="relative text-white bg-cover bg-center"
        style={{ backgroundImage: "url('/owner.jpg')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/90 to-slate-900/70" />
        <div className="relative max-w-6xl mx-auto px-4 py-14">
          <h1 className="text-3xl sm:text-4xl font-bold">Owner Dashboard</h1>
          <p className="mt-2 text-indigo-100">
            Welcome, {user.name}. Manage your boardings, photos and student inquiries.
          </p>
          <div className="mt-6 flex flex-wrap gap-4 text-sm">
            <span className="bg-white/15 backdrop-blur px-4 py-2 rounded-full">
              {boardings.length} boardings
            </span>
            <span className="bg-white/15 backdrop-blur px-4 py-2 rounded-full">
              {inquiries.length} inquiries
            </span>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-8">

      {message && (
        <div className="bg-brand-50 text-brand-700 text-sm rounded-xl px-4 py-3 mb-6">{message}</div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Add / edit form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-3 h-fit lg:sticky lg:top-24"
        >
          <h2 className="font-semibold text-lg flex items-center gap-2">
            <Plus size={18} className="text-brand-600" />
            {editingId ? 'Edit boarding' : 'Add a new boarding'}
          </h2>
          <input name="title" placeholder="Title" value={form.title} onChange={handleChange} required className={field} />
          <textarea name="description" placeholder="Description" rows={3} value={form.description} onChange={handleChange} className={field} />
          <input name="price" type="number" placeholder="Price per month" value={form.price} onChange={handleChange} required className={field} />
          <input name="address" placeholder="Address" value={form.address} onChange={handleChange} required className={field} />
          <select name="gender" value={form.gender} onChange={handleChange} className={field}>
            <option value="any">Any gender</option>
            <option value="boys">Boys</option>
            <option value="girls">Girls</option>
          </select>
          <input name="rooms" type="number" min="1" placeholder="Rooms" value={form.rooms} onChange={handleChange} className={field} />
          <input name="distanceToUni" type="number" step="0.1" placeholder="Distance to university (km)" value={form.distanceToUni} onChange={handleChange} className={field} />
          <input name="facilities" placeholder="Facilities (WiFi, Meals, Fan)" value={form.facilities} onChange={handleChange} className={field} />
          <div className="grid grid-cols-2 gap-2">
            <input name="lat" type="number" step="any" placeholder="Latitude (e.g. 6.9147)" value={form.lat} onChange={handleChange} className={field} />
            <input name="lng" type="number" step="any" placeholder="Longitude (e.g. 79.9729)" value={form.lng} onChange={handleChange} className={field} />
          </div>
          <p className="text-xs text-slate-400">Tip: open Google Maps, right-click the place, and click the numbers to copy them.</p>
          <div className="flex gap-2 pt-1">
            <button type="submit" className="flex-1 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl py-2.5 transition">
              {editingId ? 'Update boarding' : 'Add boarding'}
            </button>
            {editingId && (
              <button type="button" onClick={cancelEdit} className="px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm transition">
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* The owner's boardings and inquiries */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-semibold text-lg">My boardings ({boardings.length})</h2>
          {boardings.length === 0 && (
            <p className="text-slate-500 bg-white rounded-2xl border border-slate-100 p-8 text-center">
              You have not added any boardings yet.
            </p>
          )}

          {boardings.map((b) => (
            <div key={b._id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-slate-800">{b.title}</h3>
                  <p className="text-sm text-slate-500">
                    {b.address} | Rs. {b.price}
                  </p>
                </div>
                <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusStyle[b.status]}`}>
                  {b.status}
                </span>
              </div>

              {b.status === 'rejected' && (
                <p className="text-sm text-red-600 mt-2">Reason: {b.rejectionReason}</p>
              )}

              {/* Uploaded photos */}
              {b.images?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {b.images.map((img) => (
                    <img
                      key={img}
                      src={`http://localhost:5000${img}`}
                      alt="boarding"
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 mt-4">
                {/* Hidden file input, opened by the label button */}
                <label className="flex items-center gap-1 text-sm bg-slate-100 hover:bg-slate-200 rounded-lg px-3 py-1.5 cursor-pointer transition">
                  <ImagePlus size={16} /> Add photos
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleUpload(b._id, e.target.files)}
                  />
                </label>
                <button
                  onClick={() => startEdit(b)}
                  className="flex items-center gap-1 text-sm bg-brand-50 text-brand-700 hover:bg-brand-100 rounded-lg px-3 py-1.5 transition"
                >
                  <Pencil size={16} /> Edit
                </button>
                <button
                  onClick={() => handleDelete(b._id)}
                  className="flex items-center gap-1 text-sm bg-red-50 text-red-600 hover:bg-red-100 rounded-lg px-3 py-1.5 transition"
                >
                  <Trash2 size={16} /> Delete
                </button>
              </div>
            </div>
          ))}

          {/* Student inquiries */}
          <h2 className="font-semibold text-lg pt-4">Student inquiries ({inquiries.length})</h2>
          {inquiries.length === 0 && <p className="text-slate-500 text-sm">No inquiries yet.</p>}
          {inquiries.map((q) => (
            <div key={q._id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
              <p className="text-sm text-slate-500">
                {q.student?.name} ({q.student?.phone}) asked about <strong>{q.boarding?.title}</strong>
              </p>
              <p className="mt-2 text-slate-700">{q.message}</p>
              <div className="flex items-center gap-2 mt-3">
                <span className={`text-xs px-3 py-1 rounded-full ${statusStyle[q.status] || 'bg-slate-100'}`}>
                  {q.status}
                </span>
                {q.status === 'pending' && (
                  <>
                    <button onClick={() => answerInquiry(q._id, 'accepted')} className="text-sm bg-green-50 text-green-700 hover:bg-green-100 rounded-lg px-3 py-1.5 transition">
                      Accept
                    </button>
                    <button onClick={() => answerInquiry(q._id, 'rejected')} className="text-sm bg-red-50 text-red-600 hover:bg-red-100 rounded-lg px-3 py-1.5 transition">
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
           </div>
      </div>
    </div>
  );
}