import React, { useState } from 'react';
import { X, Plus, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProfileModal({ isOpen, onClose }) {
  const { user, currentProfile, switchProfile, addProfile } = useAuth();
  const [isAdding, setIsAdding] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [isKids, setIsKids] = useState(false);

  if (!isOpen || !user) return null;

  const handleSelect = (profileId) => {
    switchProfile(profileId);
    onClose();
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newProfileName.trim()) return;
    await addProfile(newProfileName.trim(), isKids);
    setNewProfileName('');
    setIsKids(false);
    setIsAdding(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-[#141414] border border-neutral-800 rounded-lg p-8 sm:p-12 text-center text-white">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-neutral-400 hover:text-white transition cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>

        {!isAdding ? (
          <div>
            <h1 className="text-3xl sm:text-5xl font-semibold mb-8 tracking-tight">
              Who's watching?
            </h1>

            {/* Profiles Grid */}
            <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
              {user.profiles?.map((profile) => {
                const isSelected = currentProfile?.id === profile.id;
                return (
                  <div
                    key={profile.id}
                    onClick={() => handleSelect(profile.id)}
                    className="group cursor-pointer flex flex-col items-center space-y-3"
                  >
                    <div
                      className={`w-24 h-24 sm:w-32 sm:h-32 rounded-md overflow-hidden border-2 transition-all duration-200 transform group-hover:scale-105 ${
                        isSelected
                          ? 'border-white shadow-[0_0_15px_rgba(255,255,255,0.6)]'
                          : 'border-transparent group-hover:border-neutral-400'
                      }`}
                    >
                      <img
                        src={profile.avatar}
                        alt={profile.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="text-neutral-400 group-hover:text-white font-medium text-sm sm:text-base">
                      {profile.name}
                      {profile.isKids && (
                        <span className="block text-xs text-yellow-500 font-semibold uppercase">Kids</span>
                      )}
                    </span>
                  </div>
                );
              })}

              {/* Add Profile Button */}
              <div
                onClick={() => setIsAdding(true)}
                className="group cursor-pointer flex flex-col items-center space-y-3"
              >
                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-md border-2 border-neutral-700 hover:border-white bg-[#1f1f1f] flex items-center justify-center transition-all duration-200 transform group-hover:scale-105 text-neutral-400 group-hover:text-white">
                  <Plus className="w-12 h-12" />
                </div>
                <span className="text-neutral-400 group-hover:text-white font-medium text-sm sm:text-base">
                  Add Profile
                </span>
              </div>
            </div>

            <div className="mt-12">
              <button
                onClick={onClose}
                className="border border-neutral-600 hover:border-white text-neutral-400 hover:text-white px-6 py-2 uppercase tracking-widest text-xs font-semibold transition cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Add Profile Form */
          <div className="max-w-md mx-auto text-left">
            <h2 className="text-3xl font-bold text-center mb-6">Add Profile</h2>
            <p className="text-sm text-neutral-400 text-center mb-6">
              Add a profile for another person watching Netflix.
            </p>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">Name</label>
                <input
                  type="text"
                  required
                  placeholder="Profile Name"
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  className="w-full bg-[#333333] border border-neutral-700 focus:border-white rounded px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-3 pt-2">
                <input
                  type="checkbox"
                  id="kids-checkbox"
                  checked={isKids}
                  onChange={(e) => setIsKids(e.target.checked)}
                  className="w-5 h-5 accent-red-600 rounded cursor-pointer"
                />
                <label htmlFor="kids-checkbox" className="text-sm text-neutral-300 cursor-pointer">
                  Kid? (See titles for age 12 and under only)
                </label>
              </div>

              <div className="flex items-center space-x-4 pt-4">
                <button
                  type="submit"
                  className="bg-white hover:bg-neutral-200 text-black font-bold px-6 py-2.5 rounded transition cursor-pointer"
                >
                  Continue
                </button>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="border border-neutral-600 hover:border-white text-neutral-300 px-6 py-2.5 rounded transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
