import React from 'react';
import { Search, Play, Plus, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SearchPage({ query, results = [], onSelectMovie, onPlay }) {
  const { isInWatchlist, toggleWatchlist, user } = useAuth();

  return (
    <div className="min-h-screen pt-28 pb-16 px-4 md:px-12 max-w-7xl mx-auto text-white">
      <div className="flex items-center space-x-3 mb-8">
        <Search className="w-7 h-7 text-[#E50914]" />
        <h1 className="text-2xl md:text-3xl font-bold">
          Results for <span className="text-neutral-300 italic">"{query}"</span>
        </h1>
        <span className="text-neutral-400 text-sm font-medium">({results.length} found)</span>
      </div>

      {results.length === 0 ? (
        <div className="text-center py-24 bg-[#181818]/50 border border-neutral-800 rounded-xl px-4">
          <p className="text-neutral-300 text-lg font-medium">
            Your search for "{query}" did not match any TV shows or movies.
          </p>
          <div className="text-neutral-500 text-sm mt-4 space-y-1">
            <p>Suggestions:</p>
            <p>• Try using different keywords (e.g. "Action", "Cyberpunk", "Stranger")</p>
            <p>• Looking for a movie or TV show? Try using a title or genre name.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {results.map((movie) => {
            const inWatchlist = isInWatchlist(movie.id);

            return (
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

                      {user && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWatchlist(movie);
                          }}
                          className={`w-8 h-8 rounded-full border border-neutral-500 bg-[#2a2a2a] flex items-center justify-center hover:scale-110 transition cursor-pointer ${
                            inWatchlist ? 'text-green-400 border-green-500' : 'text-white'
                          }`}
                          title={inWatchlist ? 'In My List' : 'Add to My List'}
                        >
                          {inWatchlist ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        </button>
                      )}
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
            );
          })}
        </div>
      )}
    </div>
  );
}
