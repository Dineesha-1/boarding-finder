import { Link } from 'react-router-dom';
import { Building2, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-16">
      <div className="max-w-6xl mx-auto px-4 py-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {/* About */}
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2 text-white font-bold text-lg">
            <span className="bg-gradient-to-br from-brand-500 to-indigo-700 p-2 rounded-xl">
              <Building2 size={20} />
            </span>
            BoardingFinder
          </div>
          <p className="mt-4 text-sm text-slate-400 max-w-sm leading-relaxed">
            Find safe, verified and affordable boardings near your university. Compare prices,
            read reviews from other students and contact owners directly.
          </p>
        </div>

        {/* Quick links */}
        <div>
          <h4 className="text-white font-semibold mb-3">Quick links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/boardings" className="hover:text-white transition">Browse boardings</Link></li>
            <li><Link to="/login" className="hover:text-white transition">Login</Link></li>
            <li><Link to="/register" className="hover:text-white transition">Register</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="text-white font-semibold mb-3">Contact</h4>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2"><MapPin size={14} /> Malabe, Sri Lanka</li>
            <li className="flex items-center gap-2"><Phone size={14} /> +94 77 123 4567</li>
            <li className="flex items-center gap-2"><Mail size={14} /> info@boardingfinder.lk</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <p className="max-w-6xl mx-auto px-4 py-4 text-xs text-slate-500 text-center">
          © 2026 BoardingFinder. University project.
        </p>
      </div>
    </footer>
  );
}