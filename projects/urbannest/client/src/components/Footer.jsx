import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Mail, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-700 flex items-center justify-center text-white">
                <Building2 className="w-6 h-6" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Urban<span className="text-emerald-400">Nest</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              A curated luxury and modern real estate marketplace featuring verified residences, penthouses, and architectural estates across India's prime markets.
            </p>
            <div className="pt-2 flex items-center gap-3 text-slate-300">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-emerald-300 border border-slate-700">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                Verified Property Listings
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Quick Navigation</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-emerald-400 transition">Home</Link>
              </li>
              <li>
                <Link to="/properties" className="hover:text-emerald-400 transition">Featured Listings</Link>
              </li>
              <li>
                <Link to="/properties?purpose=For+Sale" className="hover:text-emerald-400 transition">Properties for Sale</Link>
              </li>
              <li>
                <Link to="/properties?purpose=For+Rent" className="hover:text-emerald-400 transition">Rental Homes</Link>
              </li>
            </ul>
          </div>

          {/* Popular Cities */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Top Markets</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/properties?city=Hyderabad" className="hover:text-white transition">Hyderabad (Hitec City)</Link>
              </li>
              <li>
                <Link to="/properties?city=Bengaluru" className="hover:text-white transition">Bengaluru (Indiranagar)</Link>
              </li>
              <li>
                <Link to="/properties?city=Goa" className="hover:text-white transition">Goa (Coastal Luxury)</Link>
              </li>
              <li>
                <Link to="/properties?city=Mumbai" className="hover:text-white transition">Mumbai (Marine Drive)</Link>
              </li>
              <li>
                <Link to="/properties?city=Delhi+NCR" className="hover:text-white transition">Delhi NCR (DLF Estates)</Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Concierge</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>concierge@urbannest.in</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Hyderabad · Bengaluru · Mumbai</span>
              </li>
              <li className="pt-2 text-xs text-slate-300">
                <div className="text-xs text-emerald-300 bg-slate-800/90 border border-slate-700/80 rounded-lg p-2.5 mt-1">
                  Private viewing tours available daily across all featured residences and penthouses.
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Sub-footer */}
        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-300 gap-4">
          <p>© {new Date().getFullYear()} UrbanNest Luxury Estates. All rights reserved.</p>
          <div className="flex items-center gap-4 text-slate-300">
            <Link to="/properties" className="hover:text-emerald-300 transition">Curated Portfolio</Link>
            <span>·</span>
            <Link to="/properties?purpose=For+Sale" className="hover:text-emerald-300 transition">Acquisitions</Link>
            <span>·</span>
            <Link to="/properties?purpose=For+Rent" className="hover:text-emerald-300 transition">Executive Leases</Link>
            <span>·</span>
            <Link to="/login" className="hover:text-emerald-300 transition">Client Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
