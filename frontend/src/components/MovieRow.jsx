import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, Plus, Check, ThumbsUp, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function MovieRow({ title, movies = [], onSelectMovie, onPlay }) {
  const rowRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const { isInWatchlist, toggleWatchlist, user } = useAuth();

  const scroll = (direction) => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollAmount = clientWidth * 0.75;
      rowRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  if (!movies || movies.length === 0) return null;

  return (
    <div
      className="relative mb-8 md:mb-10 px-4 md:px-12 group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Row Header */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg md:text-xl font-bold text-[#e5e5e5] group-hover:text-white transition duration-200">
          {title}
        </h2>
        <span className="text-xs text-cyan-400 opacity-0 group-hover:opacity-100 transition duration-200 font-semibold cursor-pointer">
          Explore All &gt;
        </span>
      </div>

      {/* Row Container */}
      <div className="relative">
        {/* Left Scroll Arrow */}
        <button
          onClick={() => scroll('left')}
          className="absolute -left-4 md:-left-12 top-0 bottom-0 w-10 md:w-12 bg-black/60 hover:bg-black/90 text-white z-30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 cursor-pointer rounded-r"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-8 h-8 transform group-hover:scale-125 transition" />
        </button>

        {/* Movies Carousel */}
        <div
          ref={rowRef}
          className="flex items-center space-x-2 md:space-x-3 overflow-x-auto no-scrollbar scroll-smooth py-4"
        >
          {movies.map((movie) => {
            const inWatchlist = isInWatchlist(movie.id);

            return (
              <div
                key={movie.id}
                className="relative flex-none w-[160px] sm:w-[200px] md:w-[240px] lg:w-[280px] rounded overflow-hidden cursor-pointer transform transition-all duration-300 hover:scale-105 hover:z-20 group/card bg-[#181818] shadow-md hover:shadow-2xl hover:ring-1 hover:ring-neutral-700"
              >
                {/* Poster / Backdrop Image */}
                <div
                  className="aspect-video w-full bg-neutral-900 overflow-hidden"
                  onClick={() => onSelectMovie(movie)}
                >
                  <img
                    src={movie.backdrop || movie.poster}
                    alt={movie.title}
                    loading="lazy"
                    className="w-full h-full object-cover filter brightness-95 group-hover/card:brightness-105 transition duration-300"
                  />
                </div>

                {/* Card Info Overlay (Revealed on hover) */}
                <div className="p-3 bg-[#181818]">
                  {/* Action Buttons */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onPlay(movie);
                        }}
                        className="w-8 h-8 rounded-full bg-white hover:bg-neutral-200 text-black flex items-center justify-center transition cursor-pointer shadow"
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
                          className={`w-8 h-8 rounded-full border border-neutral-500 bg-[#2a2a2a] hover:border-white flex items-center justify-center transition cursor-pointer ${
                            inWatchlist ? 'text-green-400 border-green-500' : 'text-white'
                          }`}
                          title={inWatchlist ? 'In My List' : 'Add to My List'}
                        >
                          {inWatchlist ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        </button>
                      )}

                      <button
                        onClick={(e) => e.stopPropagation()}
                        className="w-8 h-8 rounded-full border border-neutral-500 bg-[#2a2a2a] hover:border-white text-white flex items-center justify-center transition cursor-pointer"
                        title="I like this"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectMovie(movie);
                      }}
                      className="w-8 h-8 rounded-full border border-neutral-500 bg-[#2a2a2a] hover:border-white text-white flex items-center justify-center transition cursor-pointer"
                      title="More Info"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Title and metadata */}
                  <h3
                    onClick={() => onSelectMovie(movie)}
                    className="font-bold text-sm text-white truncate"
                  >
                    {movie.title}
                  </h3>

                  <div className="flex items-center space-x-2 text-[11px] mt-1 font-semibold">
                    <span className="text-green-400">{movie.match || '97% Match'}</span>
                    <span className="border border-neutral-600 px-1 rounded text-[10px] text-neutral-400">
                      {movie.rating || 'TV-14'}
                    </span>
                    <span className="text-neutral-400">{movie.duration || '2h'}</span>
                    <span className="border border-neutral-600 px-1 rounded text-[9px] text-neutral-400 font-mono">
                      HD
                    </span>
                  </div>

                  {/* Genres */}
                  <div className="flex items-center space-x-1 mt-1 text-[11px] text-neutral-400 truncate">
                    {movie.genres?.slice(0, 3).map((genre, idx) => (
                      <span key={idx} className="flex items-center">
                        {genre}
                        {idx < Math.min(movie.genres.length, 3) - 1 && (
                          <span className="mx-1 text-neutral-600">•</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Scroll Arrow */}
        <button
          onClick={() => scroll('right')}
          className="absolute -right-4 md:-right-12 top-0 bottom-0 w-10 md:w-12 bg-black/60 hover:bg-black/90 text-white z-30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 cursor-pointer rounded-l"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-8 h-8 transform group-hover:scale-125 transition" />
        </button>
      </div>
    </div>
  );
}
