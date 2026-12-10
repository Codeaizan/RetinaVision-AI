import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Eye, Activity, ShieldCheck, Menu, X, Sparkles, ChevronRight } from 'lucide-react';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Analyze Retina', path: '/analyze' },
    { name: 'Research', path: '/research' },
    { name: 'Model Performance', path: '/performance' },
    { name: 'How It Works', path: '/how-it-works' },
    { name: 'About', path: '/about' },
  ];

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-navy-950/85 backdrop-blur-md border-b border-slate-800/80 shadow-lg shadow-black/40'
          : 'bg-navy-950/60 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-medical-teal/20 to-medical-cyan/10 border border-medical-teal/40 group-hover:border-medical-cyan transition-colors shadow-glow-teal">
            <Eye className="w-6 h-6 text-medical-cyan group-hover:scale-105 transition-transform" />
            <div className="absolute inset-0 rounded-xl bg-medical-teal/10 animate-ping opacity-25 pointer-events-none" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-bold tracking-tight text-white group-hover:text-medical-cyan transition-colors">
                RetinaVision<span className="text-medical-teal font-extrabold ml-1">AI</span>
              </span>
              <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-medical-teal/15 text-medical-cyan border border-medical-teal/30 rounded">
                v2.0
              </span>
            </div>
            <span className="text-[11px] text-slate-400 tracking-wide font-medium">
              Attention U-Net Vascular Telemetry
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 bg-navy-900/60 p-1.5 rounded-full border border-slate-800/80 backdrop-blur-md">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.name}
                to={link.path}
                className={`relative px-4 py-2 rounded-full text-xs font-medium tracking-wide transition-all duration-200 ${
                  isActive
                    ? 'text-white bg-medical-teal/20 border border-medical-teal/40 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Action Button */}
        <div className="hidden sm:flex items-center gap-4">
          <Link
            to="/analyze"
            className="relative inline-flex items-center justify-center px-5 py-2.5 rounded-xl text-xs font-semibold tracking-wide text-navy-950 bg-gradient-to-r from-medical-teal to-medical-cyan hover:from-medical-cyan hover:to-medical-teal transition-all duration-300 shadow-glow-cyan hover:shadow-glow-teal hover:scale-[1.02] active:scale-[0.98]"
          >
            <Activity className="w-4 h-4 mr-2" />
            Start Analysis
            <ChevronRight className="w-3.5 h-3.5 ml-1 opacity-75" />
          </Link>
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="lg:hidden flex items-center">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 focus:outline-none"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-slate-800 bg-navy-950/95 backdrop-blur-xl px-4 pt-3 pb-6 space-y-2 animate-fadeIn">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-4 py-2.5 rounded-lg text-sm font-medium ${
                  isActive
                    ? 'bg-medical-teal/20 text-medical-cyan border border-medical-teal/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
          <div className="pt-2">
            <Link
              to="/analyze"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center w-full px-5 py-3 rounded-lg text-xs font-semibold tracking-wide text-navy-950 bg-gradient-to-r from-medical-teal to-medical-cyan"
            >
              <Activity className="w-4 h-4 mr-2" />
              Start Analysis
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
