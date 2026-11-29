import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Heart, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API = 'http://localhost:5000/api/favourites';

export default function Favourites() {
  const { user } = useAuth();
  const [favs, setFavs] = useState([]);
  const authHeader = { headers: { Authorization: `Bearer ${user.token}` } };

  // Load the saved boardings
  const load = async () => {
    const res = await axios.get(API, authHeader);
    setFavs(res.data);
  };

  useEffect(() => {
    load();
  }, []);

  // Remove one boarding from the saved list
  const remove = async (boardingId) => {
    await axios.delete(`${API}/${boardingId}`, authHeader);
    load();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
        <Heart className="text-red-500" /> My favourites
      </h1>

      {favs.length === 0 && (
        <p className="text-slate-500 bg-white rounded-2xl border border-slate-100 p-10 text-center">
          You have not saved any boardings yet.
        </p>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {favs.map((f) => {
          const b = f.boarding;
          return (
            <div key={f._id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              {b.images?.length > 0 ? (
                <img src={`http://localhost:5000${b.images[0]}`} alt={b.title} className="w-full h-44 object-cover" />
              ) : (
                <div className="w-full h-44 bg-slate-100 flex items-center justify-center text-slate-400 text-sm">No photo</div>
              )}
              <div className="p-5">
                <Link to={`/boardings/${b._id}`} className="text-lg font-semibold hover:text-brand-600">
                  {b.title}
                </Link>
                <p className="flex items-center gap-1 text-sm text-slate-500 mt-1">
                  <MapPin size={14} /> {b.address}
                </p>
                <p className="mt-3 text-xl font-bold text-brand-600">Rs. {b.price}</p>
                <button
                  onClick={() => remove(b._id)}
                  className="mt-3 text-sm text-red-600 bg-red-50 hover:bg-red-100 rounded-lg px-3 py-1.5 transition"
                >
                  Remove
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}