import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  MapPin, BedDouble, Users, Phone, Mail, User, ArrowLeft, Navigation, Star, Trash2, Heart, MessageCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BoardingMap from '../components/BoardingMap';

const API = 'http://localhost:5000/api/boardings';

// Shows 5 stars, filled up to "value"
function Stars({ value, onPick }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={onPick ? 24 : 16}
          onClick={onPick ? () => onPick(n) : undefined}
          className={`${n <= value ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'} ${
            onPick ? 'cursor-pointer' : ''
          }`}
        />
      ))}
    </div>
  );
}

export default function BoardingDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [boarding, setBoarding] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');
  const [activeImg, setActiveImg] = useState(0);

  // Review form values
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');

  // Is this boarding saved by the student?
  const [saved, setSaved] = useState(false);

  // Inquiry form values
  const [inquiryText, setInquiryText] = useState('');
  const [inquiryMsg, setInquiryMsg] = useState('');

  const authHeader = { headers: { Authorization: `Bearer ${user?.token}` } };

  // Load the reviews
  const loadReviews = async () => {
    const res = await axios.get(`${API}/${id}/reviews`);
    setReviews(res.data);
  };

  // Load the boarding and its reviews
  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${API}/${id}`);
        setBoarding(res.data);
        loadReviews();
      } catch (err) {
        setError('Boarding not found');
      }
    };
    load();
  }, [id]);

  // Check if this boarding is already saved (students only)
  useEffect(() => {
    if (user?.role !== 'student') return;
    axios
      .get('http://localhost:5000/api/favourites', authHeader)
      .then((res) => setSaved(res.data.some((f) => f.boarding._id === id)));
  }, [id]);

  // Save or un-save this boarding
  const toggleSave = async () => {
    const url = `http://localhost:5000/api/favourites/${id}`;
    if (saved) await axios.delete(url, authHeader);
    else await axios.post(url, {}, authHeader);
    setSaved(!saved);
  };

  // Student sends an inquiry to the owner
  const sendInquiry = async (e) => {
    e.preventDefault();
    setInquiryMsg('');
    try {
      await axios.post(
        'http://localhost:5000/api/inquiries',
        { boardingId: id, message: inquiryText },
        authHeader
      );
      setInquiryText('');
      setInquiryMsg('Inquiry sent to the owner.');
    } catch (err) {
      setInquiryMsg(err.response?.data?.message || 'Could not send inquiry');
    }
  };

  // Student submits a review
  const submitReview = async (e) => {
    e.preventDefault();
    setReviewMsg('');
    try {
      await axios.post(`${API}/${id}/reviews`, { rating, comment }, authHeader);
      setComment('');
      setRating(5);
      loadReviews();
    } catch (err) {
      setReviewMsg(err.response?.data?.message || 'Could not add review');
    }
  };

  // Delete a review
  const removeReview = async (reviewId) => {
    await axios.delete(`${API}/${id}/reviews/${reviewId}`, authHeader);
    loadReviews();
  };

  if (error) return <p className="text-center mt-20 text-slate-500">{error}</p>;
  if (!boarding) return <p className="text-center mt-20 text-slate-500">Loading...</p>;

  const images = boarding.images || [];
  // Average rating of all reviews
  const average = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  // Build the WhatsApp link from the owner's phone number
  // 0771234567 becomes 94771234567 (Sri Lanka country code)
  const rawPhone = (boarding.owner?.phone || '').replace(/\D/g, '');
  const waPhone = rawPhone.startsWith('0') ? `94${rawPhone.slice(1)}` : rawPhone;
  const waText = encodeURIComponent(
    `Hi, I saw "${boarding.title}" on BoardingFinder. Is it still available?`
  );
  const waLink = `https://wa.me/${waPhone}?text=${waText}`;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Link to="/boardings" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-600 mb-4">
        <ArrowLeft size={16} /> Back to boardings
      </Link>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {images.length > 0 ? (
            <img src={`http://localhost:5000${images[activeImg]}`} alt={boarding.title} className="w-full h-80 object-cover rounded-2xl shadow-sm" />
          ) : (
            <div className="w-full h-80 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-400">
              No photo
            </div>
          )}

          {images.length > 1 && (
            <div className="flex gap-2 mt-3">
              {images.map((img, i) => (
                <img
                  key={img}
                  src={`http://localhost:5000${img}`}
                  alt="thumbnail"
                  onClick={() => setActiveImg(i)}
                  className={`w-20 h-20 object-cover rounded-lg cursor-pointer border-2 ${i === activeImg ? 'border-brand-600' : 'border-transparent'}`}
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
              {average && (
                <p className="flex items-center gap-1 mt-2 text-sm text-slate-600">
                  <Star size={16} className="fill-yellow-400 text-yellow-400" /> {average} ({reviews.length} reviews)
                </p>
              )}
            </div>
            <span className={`text-sm font-medium px-3 py-1 rounded-full ${boarding.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {boarding.isAvailable ? 'Available' : 'Full'}
            </span>
          </div>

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
          <p className="text-slate-600 leading-relaxed">{boarding.description || 'No description provided.'}</p>

          {boarding.facilities?.length > 0 && (
            <>
              <h2 className="text-lg font-semibold mt-8 mb-2">Facilities</h2>
              <div className="flex flex-wrap gap-2">
                {boarding.facilities.map((f) => (
                  <span key={f} className="bg-brand-50 text-brand-700 text-sm px-3 py-1 rounded-full">{f}</span>
                ))}
              </div>
            </>
          )}

          {/* Map location */}
          {boarding.lat && boarding.lng && (
            <>
              <h2 className="text-lg font-semibold mt-8 mb-2">Location</h2>
              <BoardingMap lat={boarding.lat} lng={boarding.lng} title={boarding.title} />
            </>
          )}

          {/* Reviews */}
          <h2 className="text-lg font-semibold mt-10 mb-3">Reviews ({reviews.length})</h2>

          {user?.role === 'student' && (
            <form onSubmit={submitReview} className="bg-white rounded-2xl border border-slate-100 p-5 mb-4 space-y-3">
              <p className="text-sm font-medium">Write a review</p>
              <Stars value={rating} onPick={setRating} />
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience"
                rows={3}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              {reviewMsg && <p className="text-sm text-red-600">{reviewMsg}</p>}
              <button type="submit" className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium rounded-xl px-5 py-2 transition">
                Submit review
              </button>
            </form>
          )}
          {!user && (
            <p className="text-sm text-slate-500 mb-4">
              <Link to="/login" className="text-brand-600 hover:underline">Login</Link> as a student to write a review.
            </p>
          )}

          <div className="space-y-3">
            {reviews.length === 0 && <p className="text-slate-500 text-sm">No reviews yet.</p>}
            {reviews.map((r) => (
              <div key={r._id} className="bg-white rounded-2xl border border-slate-100 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{r.student?.name}</p>
                    <Stars value={r.rating} />
                  </div>
                  {(user?._id === r.student?._id || user?.role === 'admin') && (
                    <button onClick={() => removeReview(r._id)} className="text-red-500 hover:text-red-700">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                {r.comment && <p className="text-sm text-slate-600 mt-2">{r.comment}</p>}
              </div>
            ))}
          </div>
        </div>

        {/* Price and owner contact */}
        <div>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sticky top-24">
            <p className="text-3xl font-bold text-brand-600">
              Rs. {boarding.price}
              <span className="text-sm font-normal text-slate-400"> / month</span>
            </p>

            <h3 className="font-semibold mt-6 mb-3">Contact the owner</h3>
            <div className="space-y-3 text-sm text-slate-600">
              <p className="flex items-center gap-2"><User size={16} className="text-slate-400" /> {boarding.owner?.name}</p>
              <p className="flex items-center gap-2"><Phone size={16} className="text-slate-400" /> {boarding.owner?.phone}</p>
              <p className="flex items-center gap-2"><Mail size={16} className="text-slate-400" /> {boarding.owner?.email}</p>
            </div>

            <a href={`tel:${boarding.owner?.phone}`} className="mt-6 block text-center bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl py-3 transition">
              Call owner
            </a>

            {boarding.owner?.phone && (
              <a
                href={waLink}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl py-3 transition"
              >
                <MessageCircle size={18} /> Chat on WhatsApp
              </a>
            )}

            {user?.role === 'student' && (
              <Link
                to={`/chat?boarding=${boarding._id}&title=${encodeURIComponent(boarding.title)}`}
                className="mt-3 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-xl py-3 transition"
              >
                <MessageCircle size={18} /> Chat with owner
              </Link>
            )}

            {user?.role === 'student' && (
              <button
                onClick={toggleSave}
                className="mt-3 w-full flex items-center justify-center gap-2 border border-slate-200 hover:border-red-300 rounded-xl py-3 text-sm transition"
              >
                <Heart size={18} className={saved ? 'fill-red-500 text-red-500' : 'text-slate-400'} />
                {saved ? 'Saved' : 'Save to favourites'}
              </button>
            )}

            {user?.role === 'student' && (
              <form onSubmit={sendInquiry} className="mt-6 space-y-2">
                <h3 className="font-semibold">Send an inquiry</h3>
                <textarea
                  value={inquiryText}
                  onChange={(e) => setInquiryText(e.target.value)}
                  placeholder="Hi, is this room still available?"
                  rows={3}
                  required
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                {inquiryMsg && <p className="text-sm text-brand-700">{inquiryMsg}</p>}
                <button type="submit" className="w-full bg-slate-800 hover:bg-slate-900 text-white text-sm font-medium rounded-xl py-2.5 transition">
                  Send inquiry
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}