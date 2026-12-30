import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Search, User, PlayCircle, BookOpen, Crown, Mail as MailIcon, Image as ImageIcon, Handshake } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';

export default function Navbar() {
  const { profile } = useAuth();
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const isHomePage = location.pathname === '/';
  const forceScrolledStyle = !isHomePage || isScrolled || isOpen;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: t('magazine'), path: '/magazine', icon: <BookOpen className="w-4 h-4" /> },
    { name: t('tv'), path: '/tv', icon: <PlayCircle className="w-4 h-4" /> },
    { name: t('articles'), path: '/articles', icon: <Search className="w-4 h-4" /> },
    { name: t('events'), path: '/events', icon: <Crown className="w-4 h-4" /> },
    { name: t('galeries'), path: '/galeries', icon: <ImageIcon className="w-4 h-4" /> },
    { name: t('partners'), path: '/partenaires', icon: <Handshake className="w-4 h-4" /> },
    { name: t('contact'), path: '/#contact', icon: <MailIcon className="w-4 h-4" /> },
  ];

  const categories = [
    t('cat_leadership'),
    t('cat_mindset'),
    t('cat_faith'),
    t('cat_science'),
    t('cat_culture'),
    t('cat_transformation')
  ];

  return (
    <nav 
      className={cn(
        "fixed w-full z-50 transition-all duration-500",
        forceScrolledStyle ? "bg-white/95 backdrop-blur-md shadow-[0_4px_30px_rgba(0,0,0,0.08)] py-4" : "bg-transparent py-6"
      )}
    >
      <div className="container-custom">
        <div className="flex justify-between items-center">
          {/* Mobile Menu Toggle */}
          <button 
            className={cn(
              "lg:hidden p-2 transition-colors duration-300",
              forceScrolledStyle ? "text-burgundy hover:text-gold" : "text-white hover:text-gold"
            )}
            onClick={() => setIsOpen(!isOpen)}
            aria-label={t('menu')}
            aria-expanded={isOpen}
          >
            {isOpen ? <X /> : <Menu />}
          </button>

          {/* Logo */}
          <Link to="/" className="flex flex-col items-center group flex-none whitespace-nowrap">
            <span className={cn(
              "font-serif text-2xl sm:text-3xl xl:text-4xl font-bold tracking-tighter transition-colors duration-500 group-hover:text-gold",
              forceScrolledStyle ? "text-burgundy" : "text-white"
            )}>
              Women <span className="font-light italic">Impact</span>
            </span>
            <span className={cn(
              "text-[8px] md:text-[9px] tracking-[0.25em] xl:tracking-[0.4em] uppercase transition-colors duration-500 text-center",
              forceScrolledStyle ? "text-gold" : "text-gold-light"
            )}>
              Excellence & Leadership
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center space-x-3 xl:space-x-5 2xl:space-x-8">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
              <div key={link.path} className="relative group">
                <Link
                  to={link.path}
                  className={cn(
                    "text-[11px] 2xl:text-xs uppercase tracking-normal xl:tracking-wider 2xl:tracking-widest font-medium transition-colors flex items-center gap-1 pb-1 relative",
                    forceScrolledStyle ? "text-black-rich hover:text-burgundy" : "text-white hover:text-gold",
                    isActive && (forceScrolledStyle ? "text-burgundy" : "text-gold")
                  )}
                >
                  {link.name}
                  <span 
                    className={cn(
                      "absolute bottom-0 left-0 w-full h-[1px] transform origin-left transition-transform duration-300",
                      isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                      forceScrolledStyle ? "bg-burgundy" : "bg-gold"
                    )} 
                  />
                </Link>
                {link.name === 'Articles' && (
                  <div className="absolute top-full left-0 pt-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                    <div className="bg-white shadow-xl border border-gray-100 p-6 w-64 grid grid-cols-1 gap-4">
                      {categories.map(cat => (
                        <Link 
                          key={cat}
                          to={`/articles?category=${encodeURIComponent(cat)}`}
                          className="text-[10px] uppercase tracking-widest text-black-rich hover:text-burgundy transition-colors flex items-center gap-2 group/cat"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-gold/30 group-hover/cat:bg-gold transition-colors" />
                          {cat}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )})}
            <LanguageSwitcher 
              className={cn(
                "transition-colors",
                forceScrolledStyle ? "text-gray-600 hover:text-burgundy border-gray-200" : "text-white/80 hover:text-gold border-white/20"
              )} 
            />
            <Link 
              to="/subscribe" 
              className="bg-burgundy text-white px-6 py-2 text-xs uppercase tracking-widest hover:bg-gold transition-colors duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
              {t('subscribe')}
            </Link>
            <Link 
              to="/dashboard" aria-label={t('my_account')} 
              className={cn(
                "p-2 transition-colors relative duration-300",
                forceScrolledStyle ? "text-burgundy hover:text-gold" : "text-white hover:text-gold"
              )}
            >
              <User className="w-5 h-5" />
              {profile?.role === 'admin' && (
                <span className="absolute 1 top-0 right-0 w-2.5 h-2.5 bg-gold border-2 border-white rounded-full" />
              )}
            </Link>
          </div>

          {/* Mobile Search/User Icons */}
          <div className="lg:hidden flex items-center space-x-4">
            <LanguageSwitcher className={cn(
              "border-none p-0",
              forceScrolledStyle ? "text-gray-600 hover:text-burgundy" : "text-white/80 hover:text-gold"
            )} />
            <Link to="/dashboard" aria-label={t('my_account')} className={cn(
              "transition-colors",
              forceScrolledStyle ? "text-burgundy hover:text-gold" : "text-white hover:text-gold"
            )}>
              <div className="relative">
                <User className="w-5 h-5" />
                {profile?.role === 'admin' && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-gold border-2 border-white rounded-full" />
                )}
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden absolute top-full left-0 w-full bg-white/95 backdrop-blur-md border-t border-gray-100 shadow-[0_10px_30px_rgba(0,0,0,0.1)] overflow-hidden"
          >
            <div className="flex flex-col p-6 space-y-6">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center space-x-4 text-lg font-serif transition-colors group",
                    isActive ? "text-burgundy" : "text-black-rich hover:text-burgundy"
                  )}
                >
                  <span className={cn(
                    "transition-colors",
                    isActive ? "text-burgundy" : "text-gold group-hover:text-burgundy"
                  )}>{link.icon}</span>
                  <span className="relative">
                    {link.name}
                    {isActive && <span className="absolute -bottom-1 left-0 w-1/2 h-[2px] bg-gold" />}
                  </span>
                </Link>
              )})}
              <Link
                to="/subscribe"
                onClick={() => setIsOpen(false)}
                className="w-full bg-burgundy text-white py-4 text-center uppercase tracking-widest text-sm font-bold shadow-md active:bg-gold transition-colors"
              >
                {t('subscribe_now')}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
