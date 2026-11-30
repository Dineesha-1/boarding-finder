import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import {
  Search, MapPin, BedDouble, Wifi, Users, ShieldCheck, Star, MessageCircle, Map, ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Boardings() {
  const { user } = useAuth();
  const [boardings, setBoardings] = useState([]);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: '',
    minPrice: '',
    maxPrice: '',
    gender: '',
    sort: 'newest',
  });
  const [page, setPage] = useState(1);

  // Update one filter and go back to page 1
  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1);
  };

  // Load boardings whenever the filters or the page change
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = { page, limit: 6 };
        Object.keys(filters).forEach((key) => {
          if (filters[key]) params[key] = filters[key];
        });
        const res = await axios.get('http://localhost:5000/api/boardings', { params });
        setBoardings(res.data.boardings);
        setPages(res.data.pages);
        setTotal(res.data.total);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    load();
  }, [filters, page]);

  const field =
    'border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500';

  // Steps shown in the "How it works" section
  const steps = [
    { icon: Search, title: 'Search', text: 'Filter by price, area and gender to find boardings that fit you.' },
    { icon: Map, title: 'Explore', text: 'See photos, facilities and the exact location on the map.' },
    { icon: MessageCircle, title: 'Contact', text: 'Send an inquiry or call the owner directly. No middlemen.' },
  ];

  // Reasons shown in the "Why choose us" section
  const features = [
    { icon: ShieldCheck, title: 'Verified listings', text: 'Every boarding is approved by an admin before students see it.' },
    { icon: Star, title: 'Real reviews', text: 'Read honest ratings and comments from other students.' },
    { icon: MapPin, title: 'Near your campus', text: 'See the distance to the university for every boarding.' },
  ];

  return (
    <div>
      {/* Hero section */}
            <section
        className="relative overflow-hidden text-white bg-cover bg-center"
        style={{ backgroundImage: "url('/hero.jpg')" }}
      >
        {/* Dark colour layer so the text stays easy to read */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/85 via-indigo-800/75 to-slate-900/80" />
        {/* Decorative circles */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute -bottom-32 -right-24 w-[28rem] h-[28rem] bg-purple-400/20 rounded-full blur-3xl" />

        <div className="relative max-w-6xl mx-auto px-4 py-20 text-center">
          <span className="inline-block bg-white/15 backdrop-blur text-sm px-4 py-1.5 rounded-full mb-6">
            Trusted by students near the university
          </span>
          <h1 className="text-4xl sm:text-6xl font-bold leading-tight">
            Find your perfect <span className="text-yellow-300">boarding</span>
            <br className="hidden sm:block" /> near the university
          </h1>
          <p className="mt-5 text-lg text-indigo-100 max-w-2xl mx-auto">
            Browse verified boardings, compare prices, read reviews and contact owners directly.
          </p>

          {/* Search box */}
          <div className="mt-10 max-w-2xl mx-auto relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={22} />
            <input
              name="search"
              placeholder="Search by name or area (e.g. Malabe)"
              value={filters.search}
              onChange={handleChange}
              className="w-full rounded-full bg-white pl-14 pr-4 py-5 text-slate-800 placeholder-slate-400 shadow-2xl focus:outline-none focus:ring-4 focus:ring-white/40"
            />
          </div>

          {/* Stats */}
          <div className="mt-12 grid grid-cols-3 max-w-xl mx-auto gap-4">
            <div>
              <p className="text-3xl font-bold">{total}+</p>
              <p className="text-sm text-indigo-200">Boardings</p>
            </div>
            <div>
              <p className="text-3xl font-bold">100%</p>
              <p className="text-sm text-indigo-200">Verified</p>
            </div>
            <div>
              <p className="text-3xl font-bold">Free</p>
              <p className="text-sm text-indigo-200">For students</p>
            </div>
          </div>
        </div>
      </section>

      {/* Listings */}
      <main className="max-w-6xl mx-auto px-4 py-14">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-slate-800">Available boardings</h2>
          <p className="text-slate-500 mt-2">Use the filters to narrow down your choices</p>
        </div>

        <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 mb-8 flex flex-wrap gap-3 items-center">
          <input name="minPrice" type="number" placeholder="Min price" value={filters.minPrice} onChange={handleChange} className={`${field} w-32`} />
          <input name="maxPrice" type="number" placeholder="Max price" value={filters.maxPrice} onChange={handleChange} className={`${field} w-32`} />
          <select name="gender" value={filters.gender} onChange={handleChange} className={field}>
            <option value="">Any gender</option>
            <option value="boys">Boys</option>
            <option value="girls">Girls</option>
          </select>
          <select name="sort" value={filters.sort} onChange={handleChange} className={`${field} ml-auto`}>
            <option value="newest">Newest</option>
            <option value="priceAsc">Price: low to high</option>
            <option value="priceDesc">Price: high to low</option>
          </select>
        </div>

        {loading && <p className="text-slate-500 text-center">Loading...</p>}
        {!loading && boardings.length === 0 && (
          <p className="text-slate-500 text-center py-10">No boardings found.</p>
        )}

        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {boardings.map((b) => (
            <Link
              to={`/boardings/${b._id}`}
              key={b._id}
              className="group bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-300"
            >
              <div className="relative overflow-hidden">
                {b.images?.length > 0 ? (
                  <img
                    src={`http://localhost:5000${b.images[0]}`}
                    alt={b.title}
                    className="w-full h-52 object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-52 bg-gradient-to-br from-brand-100 to-indigo-200 flex items-center justify-center text-brand-500 text-sm">
                    No photo
                  </div>
                )}
                <span
                  className={`absolute top-3 left-3 text-xs font-medium px-3 py-1 rounded-full shadow ${
                    b.isAvailable ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                  }`}
                >
                  {b.isAvailable ? 'Available' : 'Full'}
                </span>
                <span className="absolute bottom-3 right-3 bg-white/95 text-brand-600 font-bold text-sm px-3 py-1 rounded-full shadow">
                  Rs. {b.price}
                </span>
              </div>

              <div className="p-5">
                <h3 className="text-lg font-semibold text-slate-800 group-hover:text-brand-600 transition">
                  {b.title}
                </h3>
                <p className="flex items-center gap-1 text-sm text-slate-500 mt-1">
                  <MapPin size={14} /> {b.address}
                </p>

                <div className="flex flex-wrap gap-3 text-xs text-slate-600 mt-4 pt-4 border-t border-slate-100">
                  <span className="flex items-center gap-1"><Users size={14} /> {b.gender}</span>
                  <span className="flex items-center gap-1"><BedDouble size={14} /> {b.rooms} room(s)</span>
                  {b.facilities?.includes('WiFi') && (
                    <span className="flex items-center gap-1"><Wifi size={14} /> WiFi</span>
                  )}
                  {b.distanceToUni && <span>{b.distanceToUni} km to uni</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Pagination */}
        <div className="mt-10 flex items-center justify-center gap-4">
          <button
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="px-5 py-2 rounded-xl bg-brand-600 text-white text-sm hover:bg-brand-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition"
          >
            Previous
          </button>
          <span className="text-sm text-slate-600">Page {page} of {pages || 1}</span>
          <button
            disabled={page >= pages}
            onClick={() => setPage(page + 1)}
            className="px-5 py-2 rounded-xl bg-brand-600 text-white text-sm hover:bg-brand-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition"
          >
            Next
          </button>
        </div>
      </main>

      {/* How it works */}
      <section className="bg-white py-16 border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-slate-800">How it works</h2>
          <p className="text-center text-slate-500 mt-2 mb-10">Three simple steps to your new home</p>
          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.title} className="text-center p-6 rounded-2xl bg-slate-50 hover:shadow-lg transition">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-700 text-white flex items-center justify-center mb-4">
                  <s.icon size={26} />
                </div>
                <p className="text-xs font-semibold text-brand-600">STEP {i + 1}</p>
                <h3 className="text-lg font-semibold text-slate-800 mt-1">{s.title}</h3>
                <p className="text-sm text-slate-500 mt-2">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center text-slate-800">Why BoardingFinder?</h2>
        <p className="text-center text-slate-500 mt-2 mb-10">Built for students, trusted by owners</p>
        <div className="grid gap-6 md:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition">
              <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
                <f.icon size={24} />
              </div>
              <h3 className="font-semibold text-slate-800">{f.title}</h3>
              <p className="text-sm text-slate-500 mt-2">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to action (only for visitors who are not logged in) */}
      {!user && (
        <section className="max-w-6xl mx-auto px-4 pb-4">
          <div className="rounded-3xl bg-gradient-to-r from-brand-600 to-indigo-800 text-white p-10 text-center">
            <h2 className="text-3xl font-bold">Own a boarding house?</h2>
            <p className="mt-2 text-indigo-100">List it for free and reach hundreds of students.</p>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 mt-6 bg-white text-brand-600 font-semibold rounded-full px-6 py-3 hover:scale-105 transition"
            >
              Get started <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}