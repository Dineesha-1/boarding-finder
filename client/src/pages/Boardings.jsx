import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Search, MapPin, BedDouble, Wifi, Users } from 'lucide-react';

export default function Boardings() {
  const [boardings, setBoardings] = useState([]);
  const [pages, setPages] = useState(1);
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
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    load();
  }, [filters, page]);

  const field =
    'border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500';

  return (
    <div>
      {/* Hero section */}
      <section className="bg-gradient-to-br from-brand-600 to-indigo-800 text-white">
        <div className="max-w-6xl mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl sm:text-5xl font-bold leading-tight">
            Find your perfect boarding
            <br className="hidden sm:block" /> near the university
          </h1>
          <p className="mt-4 text-brand-100 max-w-xl mx-auto">
            Browse verified boardings, compare prices and contact owners directly.
          </p>

          {/* Search box inside the hero */}
          <div className="mt-8 max-w-2xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              name="search"
              placeholder="Search by name or area (e.g. Malabe)"
              value={filters.search}
              onChange={handleChange}
              className="w-full rounded-full bg-white pl-12 pr-4 py-4 text-slate-800 placeholder-slate-400 shadow-lg focus:outline-none focus:ring-4 focus:ring-white/40"
            />
          </div>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 py-10">
        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 mb-8 flex flex-wrap gap-3 items-center">
          <input
            name="minPrice"
            type="number"
            placeholder="Min price"
            value={filters.minPrice}
            onChange={handleChange}
            className={`${field} w-32`}
          />
          <input
            name="maxPrice"
            type="number"
            placeholder="Max price"
            value={filters.maxPrice}
            onChange={handleChange}
            className={`${field} w-32`}
          />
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

        {loading && <p className="text-slate-500">Loading...</p>}
        {!loading && boardings.length === 0 && (
          <p className="text-slate-500 text-center py-10">No boardings found.</p>
        )}

        {/* Cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-48 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-400 text-sm">
                    No photo
                  </div>
                )}
                <span
                  className={`absolute top-3 left-3 text-xs font-medium px-3 py-1 rounded-full ${
                    b.isAvailable ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                  }`}
                >
                  {b.isAvailable ? 'Available' : 'Full'}
                </span>
              </div>

              <div className="p-5">
                <h3 className="text-lg font-semibold text-slate-800 group-hover:text-brand-600 transition">
                  {b.title}
                </h3>
                <p className="flex items-center gap-1 text-sm text-slate-500 mt-1">
                  <MapPin size={14} /> {b.address}
                </p>

                <div className="flex flex-wrap gap-3 text-xs text-slate-600 mt-3">
                  <span className="flex items-center gap-1">
                    <Users size={14} /> {b.gender}
                  </span>
                  <span className="flex items-center gap-1">
                    <BedDouble size={14} /> {b.rooms} room(s)
                  </span>
                  {b.facilities?.includes('WiFi') && (
                    <span className="flex items-center gap-1">
                      <Wifi size={14} /> WiFi
                    </span>
                  )}
                  {b.distanceToUni && <span>{b.distanceToUni} km to uni</span>}
                </div>

                <p className="mt-4 text-xl font-bold text-brand-600">
                  Rs. {b.price}
                  <span className="text-sm font-normal text-slate-400"> / month</span>
                </p>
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
          <span className="text-sm text-slate-600">
            Page {page} of {pages || 1}
          </span>
          <button
            disabled={page >= pages}
            onClick={() => setPage(page + 1)}
            className="px-5 py-2 rounded-xl bg-brand-600 text-white text-sm hover:bg-brand-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition"
          >
            Next
          </button>
        </div>
      </main>
    </div>
  );
}