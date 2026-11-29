import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { MapPin, BedDouble, Users, Phone, Mail, User, ArrowLeft, Navigation } from 'lucide-react';

export default function BoardingDetails() {
  // The id comes from the address, e.g. /boardings/123
  const { id } = useParams();
  const [boarding, setBoarding] = useState(null);
  const [error, setError] = useState('');
  // The photo currently shown big
  const [activeImg, setActiveImg] = useState(0);

  // Load this boarding from the backend
  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/boardings/${id}`);
        setBoarding(res.data);
      } catch (err) {
        setError('Boarding not found');
      }
    };
    load();
  }, [id]);

  if (error) return <p className="text-center mt-20 text-slate-500">{error}</p>;
  if (!boarding) return <p className="text-center mt-20 text-slate-500">Loading...</p>;

  const images = boarding.images || [];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Link
        to="/boardings"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-600 mb-4"
      >
        <ArrowLeft size={16} /> Back to boardings
      </Link>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left side: photos and details */}
        <div className="lg:col-span-2">
          {/* Big photo */}
          {images.length > 0 ? (
            <img
              src={`http://localhost:5000${images[activeImg]}`}
              alt={boarding.title}
              className="w-full h-80 object-cover rounded-2xl shadow-sm"
            />
          ) : (
            <div className="w-full h-80 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-400">
              No photo
            </div>
          )}

          {/* Small photos to switch between */}
          {images.length > 1 && (
            <div className="flex gap-2 mt-3">
              {images.map((img, i) => (
                <img
                  key={img}
                  src={`http://localhost:5000${img}`}
                  alt="thumbnail"
                  onClick={() => setActiveImg(i)}
                  className={`w-20 h-20 object-cover rounded-lg cursor-pointer border-2 ${
                    i === activeImg ? 'border-brand-600' : 'border-transparent'
                  }`}
                />
              ))}
            </div>
          )}

          <div className="mt-6 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-800">{boarding.title}</h1>
              <p className="flex items-center gap-1 text-slate-500 mt-1">
                <MapPin size={16} /> {boarding.address}
              </p>
            </div>
            <span
              className={`text-sm font-medium px-3 py-1 rounded-full ${
                boarding.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}
            >
              {boarding.isAvailable ? 'Available' : 'Full'}
            </span>
          </div>

          {/* Quick facts */}
          <div className="flex flex-wrap gap-3 mt-4">
            <span className="flex items-center gap-1 bg-white border border-slate-100 rounded-xl px-3 py-2 text-sm">
              <Users size={16} className="text-brand-600" /> {boarding.gender}
            </span>
            <span className="flex items-center gap-1 bg-white border border-slate-100 rounded-xl px-3 py-2 text-sm">
              <BedDouble size={16} className="text-brand-600" /> {boarding.rooms} room(s)
            </span>
            {boarding.distanceToUni && (
              <span className="flex items-center gap-1 bg-white border border-slate-100 rounded-xl px-3 py-2 text-sm">
                <Navigation size={16} className="text-brand-600" /> {boarding.distanceToUni} km to university
              </span>
            )}
          </div>

          <h2 className="text-lg font-semibold mt-8 mb-2">About this place</h2>
          <p className="text-slate-600 leading-relaxed">
            {boarding.description || 'No description provided.'}
          </p>

          {boarding.facilities?.length > 0 && (
            <>
              <h2 className="text-lg font-semibold mt-8 mb-2">Facilities</h2>
              <div className="flex flex-wrap gap-2">
                {boarding.facilities.map((f) => (
                  <span key={f} className="bg-brand-50 text-brand-700 text-sm px-3 py-1 rounded-full">
                    {f}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Right side: price and owner contact */}
        <div>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sticky top-24">
            <p className="text-3xl font-bold text-brand-600">
              Rs. {boarding.price}
              <span className="text-sm font-normal text-slate-400"> / month</span>
            </p>

            <h3 className="font-semibold mt-6 mb-3">Contact the owner</h3>
            <div className="space-y-3 text-sm text-slate-600">
              <p className="flex items-center gap-2">
                <User size={16} className="text-slate-400" /> {boarding.owner?.name}
              </p>
              <p className="flex items-center gap-2">
                <Phone size={16} className="text-slate-400" /> {boarding.owner?.phone}
              </p>
              <p className="flex items-center gap-2">
                <Mail size={16} className="text-slate-400" /> {boarding.owner?.email}
              </p>
            </div>

            <a
              href={`tel:${boarding.owner?.phone}`}
              className="mt-6 block text-center bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl py-3 transition"
            >
              Call owner
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}