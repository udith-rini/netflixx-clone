import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, ChevronDown, User, LogOut, Check, Plus, Film, Tv, Flame, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ activeTab, setActiveTab, onOpenAuth, onOpenProfiles, onSearch, searchQuery }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const searchInputRef = useRef(null);
  const userMenuRef = useRef(null);

  const { user, currentProfile, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (showSearch && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [showSearch]);

  // Click outside to close user dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'tv', label: 'TV Shows' },
    { id: 'movies', label: 'Movies' },
    { id: 'popular', label: 'New & Popular' },
    { id: 'mylist', label: 'My List' },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 px-4 md:px-12 py-3 md:py-4 flex items-center justify-between ${
        isScrolled ? 'bg-[#141414]/95 shadow-lg backdrop-blur-sm' : 'bg-gradient-to-b from-black/80 via-black/40 to-transparent'
      }`}
    >
      {/* Left: Brand Logo & Navigation */}
      <div className="flex items-center space-x-6 md:space-x-10">
        <button
          onClick={() => { setActiveTab('home'); onSearch(''); setShowSearch(false); }}
          className="focus:outline-none flex items-center space-x-1 cursor-pointer group"
        >
          <span className="text-2xl md:text-3xl font-extrabold tracking-tighter text-[#E50914] uppercase drop-shadow-[0_2px_10px_rgba(229,9,20,0.5)]">
            NETFLIX
          </span>
        </button>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center space-x-6 text-sm font-medium">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => {
                setActiveTab(link.id);
                if (searchQuery) onSearch('');
              }}
              className={`transition-colors duration-200 cursor-pointer ${
                activeTab === link.id && !searchQuery
                  ? 'text-white font-bold'
                  : 'text-[#e5e5e5] hover:text-[#b3b3b3]'
              }`}
            >
              {link.label}
            </button>
          ))}
        </div>
      </div>

      {/* Right: Search, Notifications, Profile */}
      <div className="flex items-center space-x-4 md:space-x-6 text-white text-sm">
        {/* Search Bar */}
        <div className="relative flex items-center">
          <div
            className={`flex items-center transition-all duration-300 border ${
              showSearch
                ? 'w-48 sm:w-64 md:w-72 bg-black/80 border-white px-2 py-1'
                : 'w-8 border-transparent bg-transparent justify-end'
            }`}
          >
            <button
              onClick={() => {
                setShowSearch(!showSearch);
                if (showSearch && searchQuery) onSearch('');
              }}
              className="text-white hover:text-gray-300 cursor-pointer focus:outline-none"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>
            {showSearch && (
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearch(e.target.value)}
                placeholder="Titles, people, genres"
                className="w-full bg-transparent text-white text-sm px-2 focus:outline-none placeholder-gray-400"
              />
            )}
          </div>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="text-gray-300 hover:text-white transition cursor-pointer relative"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#E50914] rounded-full"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-72 bg-[#181818] border border-gray-800 rounded-md shadow-2xl py-2 z-50 text-xs">
              <div className="px-4 py-2 border-b border-gray-800 font-semibold text-gray-300">
                Recent Notifications
              </div>
              <div className="px-4 py-3 hover:bg-neutral-800 cursor-pointer flex items-center space-x-3 transition">
                <div className="w-10 h-10 rounded bg-red-600 flex items-center justify-center font-bold text-white shrink-0">
                  N
                </div>
                <div>
                  <p className="font-semibold text-white">Stranger Things Season 5</p>
                  <p className="text-gray-400 text-[11px]">Final episodes now streaming</p>
                </div>
              </div>
              <div className="px-4 py-3 hover:bg-neutral-800 cursor-pointer flex items-center space-x-3 transition">
                <div className="w-10 h-10 rounded bg-indigo-600 flex items-center justify-center font-bold text-white shrink-0">
                  N
                </div>
                <div>
                  <p className="font-semibold text-white">Cyberpunk: Edgerunners</p>
                  <p className="text-gray-400 text-[11px]">Recommended for your taste</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Account / Sign In */}
        {user ? (
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-2 focus:outline-none cursor-pointer group"
            >
              <img
                src={currentProfile?.avatar || user.avatar}
                alt={currentProfile?.name || user.name}
                className="w-8 h-8 rounded object-cover border border-transparent group-hover:border-white transition"
              />
              <ChevronDown
                className={`w-4 h-4 text-gray-300 transition-transform duration-200 ${
                  showUserMenu ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Profile Menu Dropdown */}
            {showUserMenu && (
              <div className="absolute right-0 mt-3 w-56 bg-[#181818] border border-gray-800 rounded-md shadow-2xl py-2 z-50 text-sm">
                <div className="px-4 py-2 border-b border-gray-800">
                  <p className="text-xs text-gray-400">Signed in as</p>
                  <p className="font-bold text-white truncate">{user.name}</p>
                  <span className="inline-block mt-1 text-[10px] bg-red-600/30 text-red-400 border border-red-500/30 px-2 py-0.5 rounded font-medium">
                    Profile: {currentProfile?.name || 'Default'}
                  </span>
                </div>

                {/* Switch Profiles */}
                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    onOpenProfiles();
                  }}
                  className="w-full text-left px-4 py-2.5 hover:bg-neutral-800 flex items-center space-x-3 text-gray-200 hover:text-white transition"
                >
                  <User className="w-4 h-4 text-gray-400" />
                  <span>Manage Profiles</span>
                </button>

                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    setActiveTab('mylist');
                  }}
                  className="w-full text-left px-4 py-2.5 hover:bg-neutral-800 flex items-center space-x-3 text-gray-200 hover:text-white transition"
                >
                  <Heart className="w-4 h-4 text-gray-400" />
                  <span>My Watchlist</span>
                </button>

                <div className="border-t border-gray-800 my-1"></div>

                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    logout();
                  }}
                  className="w-full text-left px-4 py-2.5 hover:bg-neutral-800 flex items-center space-x-3 text-red-400 hover:text-red-300 transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out of Netflix</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="bg-[#E50914] hover:bg-[#c11119] text-white px-4 py-1.5 rounded text-sm font-semibold transition cursor-pointer shadow-md"
          >
            Sign In
          </button>
        )}
      </div>
    </nav>
  );
}
