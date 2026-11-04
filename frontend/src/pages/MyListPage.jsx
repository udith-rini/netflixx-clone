import React from 'react';
import { Play, Trash2, Heart, Film } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function MyListPage({ onSelectMovie, onPlay, onBrowseHome }) {
  const { watchlistMovies, toggleWatchlist } = useAuth();

  return (
    <div className="min-h-screen pt-28 pb-16 px-4 md:px-12 max-w-7xl mx-auto text-white">
      <div className="flex items-center space-x-3 mb-8">
        <Heart className="w-8 h-8 text-[#E50914] fill-[#E50914]" />
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">My List</h1>
        <span className="text-neutral-400 text-sm font-medium">({watchlistMovies.length} titles)</span>
      </div>

      {watchlistMovies.length === 0 ? (
        <div className="text-center py-24 bg-[#181818]/50 border border-neutral-800 rounded-xl px-4">
          <Film className="w-16 h-16 text-neutral-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-neutral-300">Your list is currently empty</h2>
          <p className="text-neutral-500 text-sm max-w-md mx-auto mt-2 mb-6">
            Explore trending movies and series and click the "+" icon to add them to your watchlist.
          </p>
          <button
            onClick={onBrowseHome}
            className="bg-[#E50914] hover:bg-[#c11119] text-white px-6 py-2.5 rounded font-bold text-sm transition cursor-pointer shadow"
          >
            Explore Titles
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {watchlistMovies.map((movie) => (
            <div
              key={movie.id}
              className="group relative bg-[#181818] rounded-md overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300"
              onClick={() => onSelectMovie(movie)}
            >
              <div className="aspect-[2/3] w-full relative">
                <img
                  src={movie.poster || movie.backdrop}
                  alt={movie.title}
                  className="w-full h-full object-cover filter brightness-95 group-hover:brightness-105 transition"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-300 flex flex-col justify-end p-3">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlay(movie);
                      }}
                      className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center hover:scale-110 transition cursor-pointer"
                      title="Play"
                    >
                      <Play className="w-4 h-4 fill-black ml-0.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWatchlist(movie);
                      }}
                      className="w-8 h-8 rounded-full bg-neutral-800 text-red-400 hover:text-red-300 flex items-center justify-center hover:scale-110 transition cursor-pointer"
                      title="Remove from List"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-2.5">
                <h3 className="font-bold text-sm text-white truncate">{movie.title}</h3>
                <div className="flex items-center space-x-2 text-[11px] text-neutral-400 mt-1 font-semibold">
                  <span className="text-green-400">{movie.match}</span>
                  <span>{movie.year}</span>
                  <span className="border border-neutral-700 px-1 rounded text-[10px]">{movie.rating}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
