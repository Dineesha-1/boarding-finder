import { Building2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-16">
      <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-white font-semibold">
          <Building2 size={20} /> Boarding Finder
        </div>
        <p className="text-sm">Find a safe and affordable boarding near your university.</p>
        <p className="text-xs text-slate-500">© 2026 Boarding Finder</p>
      </div>
    </footer>
  );
}