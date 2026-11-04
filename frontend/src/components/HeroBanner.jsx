import React, { useState } from 'react';
import { Play, Info, Volume2, VolumeX, Check, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function HeroBanner({ movie, onPlay, onSelectMovie }) {
  const [isMuted, setIsMuted] = useState(true);
  const { isInWatchlist, toggleWatchlist, user } = useAuth();

  if (!movie) {
    return (
      <div className="h-[75vh] w-full bg-[#141414] animate-pulse flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#E50914] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const inWatchlist = isInWatchlist(movie.id);

  return (
    <div className="relative h-[80vh] md:h-[85vh] lg:h-[90vh] w-full text-white select-none">
      {/* Background Image / Backdrop */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src={movie.backdrop}
          alt={movie.title}
          className="w-full h-full object-cover object-center filter brightness-90 transform scale-105 transition-transform duration-1000 ease-out"
        />
        {/* Gradients to blend seamlessly into Netflix black background */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/40 to-transparent w-full md:w-3/4"></div>
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#141414] via-[#141414]/70 to-transparent"></div>
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/80 to-transparent"></div>
      </div>

      {/* Content Overlay */}
      <div className="relative z-10 h-full max-w-7xl mx-auto px-4 md:px-12 flex flex-col justify-center pb-20">
        {/* Netflix Brand Tag */}
        <div className="flex items-center space-x-2 mb-3">
          <span className="text-xl md:text-2xl font-black text-[#E50914] tracking-widest uppercase drop-shadow">
            N
          </span>
          <span className="text-xs md:text-sm font-semibold tracking-widest text-neutral-300 uppercase">
            FILM / SERIES
          </span>
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold max-w-2xl leading-tight tracking-tight drop-shadow-2xl">
          {movie.title}
        </h1>

        {/* Metadata info */}
        <div className="flex items-center space-x-3 mt-4 text-xs md:text-sm font-semibold">
          <span className="text-green-400 font-bold">{movie.match || '98% Match'}</span>
          <span className="text-neutral-400">{movie.year || '2024'}</span>
          <span className="border border-neutral-600 bg-black/40 px-1.5 py-0.5 rounded text-[11px] text-neutral-300">
            {movie.rating || 'TV-MA'}
          </span>
          <span className="text-neutral-300">{movie.duration || '2 Seasons'}</span>
          <span className="border border-neutral-500/70 text-[10px] px-1.5 py-0.5 rounded text-neutral-300 font-mono">
            {movie.quality || '4K Ultra HD'}
          </span>
        </div>

        {/* Overview */}
        <p className="mt-4 text-sm sm:text-base md:text-lg text-neutral-200 max-w-xl line-clamp-3 md:line-clamp-4 drop-shadow-md leading-relaxed">
          {movie.overview}
        </p>

        {/* Buttons */}
        <div className="flex items-center space-x-3 mt-6">
          <button
            onClick={() => onPlay(movie)}
            className="flex items-center justify-center space-x-2 bg-white hover:bg-neutral-200 text-black px-6 py-2.5 md:px-8 md:py-3 rounded font-bold text-sm md:text-base transition duration-200 cursor-pointer shadow-lg hover:scale-105 active:scale-95"
          >
            <Play className="w-5 h-5 fill-black" />
            <span>Play</span>
          </button>

          <button
            onClick={() => onSelectMovie(movie)}
            className="flex items-center justify-center space-x-2 bg-neutral-600/70 hover:bg-neutral-600/90 text-white px-6 py-2.5 md:px-7 md:py-3 rounded font-semibold text-sm md:text-base backdrop-blur-sm transition duration-200 cursor-pointer hover:scale-105 active:scale-95"
          >
            <Info className="w-5 h-5" />
            <span>More Info</span>
          </button>

          {user && (
            <button
              onClick={() => toggleWatchlist(movie)}
              className={`p-2.5 md:p-3 rounded-full border border-neutral-400/80 bg-black/40 hover:border-white hover:bg-black/70 transition duration-200 cursor-pointer ${
                inWatchlist ? 'text-green-400 border-green-500' : 'text-white'
              }`}
              title={inWatchlist ? 'In My List' : 'Add to My List'}
            >
              {inWatchlist ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      {/* Right controls: Mute audio toggle & Rating pill */}
      <div className="absolute right-0 bottom-28 md:bottom-24 z-20 flex items-center space-x-3">
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="border border-white/40 p-2 md:p-2.5 rounded-full bg-black/30 hover:bg-black/60 transition cursor-pointer text-white"
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <VolumeX className="w-4 h-4 md:w-5 md:h-5" /> : <Volume2 className="w-4 h-4 md:w-5 md:h-5" />}
        </button>

        <div className="bg-neutral-800/80 border-l-3 border-neutral-400 py-1 px-3 text-xs font-semibold text-neutral-300">
          {movie.rating || 'TV-MA'}
        </div>
      </div>
    </div>
  );
}
