import React, { useEffect, useState } from 'react';
import { X, Play, Plus, Check, ThumbsUp, Volume2, VolumeX } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function MovieModal({ movie, onClose, onPlay }) {
  const [details, setDetails] = useState(movie);
  const [loading, setLoading] = useState(false);
  const { isInWatchlist, toggleWatchlist, user } = useAuth();

  useEffect(() => {
    if (!movie) return;
    async function fetchMore() {
      try {
        setLoading(true);
        const data = await api.getMovieDetails(movie.id);
        setDetails(data);
      } catch (err) {
        console.error('Error fetching movie details:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchMore();
  }, [movie]);

  // Lock body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  if (!movie) return null;

  const current = details || movie;
  const inWatchlist = isInWatchlist(current.id);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex justify-center py-6 px-4">
      {/* Modal Card */}
      <div className="relative w-full max-w-4xl bg-[#181818] rounded-xl overflow-hidden shadow-2xl border border-neutral-800 text-white animate-in fade-in zoom-in-95 duration-200 my-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-30 w-9 h-9 rounded-full bg-[#181818]/80 hover:bg-neutral-800 border border-neutral-700 flex items-center justify-center text-white transition cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Preview Header */}
        <div className="relative aspect-video w-full">
          <img
            src={current.backdrop || current.poster}
            alt={current.title}
            className="w-full h-full object-cover filter brightness-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-transparent to-black/30"></div>

          {/* Action Overlay */}
          <div className="absolute bottom-6 left-6 md:left-10 z-20 flex flex-col space-y-4">
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black drop-shadow-lg">
              {current.title}
            </h1>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => {
                  onClose();
                  onPlay(current);
                }}
                className="flex items-center space-x-2 bg-white hover:bg-neutral-200 text-black px-6 py-2 rounded font-bold text-sm md:text-base transition cursor-pointer shadow hover:scale-105 active:scale-95"
              >
                <Play className="w-5 h-5 fill-black" />
                <span>Play</span>
              </button>

              {user && (
                <button
                  onClick={() => toggleWatchlist(current)}
                  className={`w-10 h-10 rounded-full border border-neutral-400 bg-black/60 hover:border-white flex items-center justify-center transition cursor-pointer ${
                    inWatchlist ? 'text-green-400 border-green-500' : 'text-white'
                  }`}
                  title={inWatchlist ? 'In My List' : 'Add to My List'}
                >
                  {inWatchlist ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                </button>
              )}

              <button
                className="w-10 h-10 rounded-full border border-neutral-400 bg-black/60 hover:border-white text-white flex items-center justify-center transition cursor-pointer"
                title="Like"
              >
                <ThumbsUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Details Body */}
        <div className="p-6 md:p-10 space-y-8">
          {/* Metadata Row & Synopsis */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left 2 Cols: Info & Overview */}
            <div className="md:col-span-2 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5 text-sm font-semibold">
                <span className="text-green-400 font-bold">{current.match || '98% Match'}</span>
                <span className="text-neutral-400">{current.year || '2024'}</span>
                <span className="border border-neutral-600 bg-neutral-800/80 px-1.5 py-0.5 rounded text-xs text-neutral-300">
                  {current.rating || 'TV-MA'}
                </span>
                <span className="text-neutral-300">{current.duration || '2 Seasons'}</span>
                <span className="border border-neutral-600 px-1.5 py-0.5 rounded text-[11px] font-mono text-neutral-300">
                  {current.quality || '4K Ultra HD'}
                </span>
                <span className="border border-neutral-600 px-1.5 py-0.5 rounded text-[11px] text-neutral-300">
                  {current.audio || 'Spatial Audio'}
                </span>
              </div>

              <p className="text-neutral-200 text-base leading-relaxed">
                {current.overview}
              </p>
            </div>

            {/* Right 1 Col: Cast, Genres, Tags */}
            <div className="space-y-3 text-sm border-t md:border-t-0 md:border-l border-neutral-800 md:pl-6 pt-4 md:pt-0">
              <div>
                <span className="text-neutral-400">Cast: </span>
                <span className="text-neutral-200">{current.cast?.join(', ') || 'N/A'}</span>
              </div>
              <div>
                <span className="text-neutral-400">Genres: </span>
                <span className="text-neutral-200">{current.genres?.join(', ') || 'N/A'}</span>
              </div>
              <div>
                <span className="text-neutral-400">This title is: </span>
                <span className="text-neutral-200">{current.tags?.join(', ') || 'Exciting'}</span>
              </div>
            </div>
          </div>

          {/* More Like This (Related Titles) */}
          {current.related && current.related.length > 0 && (
            <div className="border-t border-neutral-800 pt-6">
              <h3 className="text-xl font-bold mb-4">More Like This</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {current.related.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#242424] rounded-md overflow-hidden group cursor-pointer hover:bg-[#2e2e2e] transition flex flex-col justify-between"
                    onClick={() => {
                      setDetails(item);
                    }}
                  >
                    <div className="aspect-video w-full relative">
                      <img
                        src={item.backdrop || item.poster}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 right-2 bg-black/70 text-xs px-1.5 py-0.5 rounded font-mono">
                        {item.duration}
                      </span>
                    </div>

                    <div className="p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-green-400 text-xs font-semibold">{item.match}</span>
                        <span className="border border-neutral-600 px-1 rounded text-[10px] text-neutral-400">
                          {item.rating}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-white line-clamp-1">{item.title}</h4>
                      <p className="text-xs text-neutral-400 mt-1 line-clamp-2">{item.overview}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* About This Title */}
          <div className="border-t border-neutral-800 pt-6 text-sm text-neutral-400 space-y-2">
            <h3 className="text-lg font-bold text-white mb-2">About {current.title}</h3>
            <p>
              <span className="text-neutral-500">Maturity Rating: </span>
              <span className="border border-neutral-700 px-1 py-0.5 rounded text-xs text-white mr-2">
                {current.rating}
              </span>
              Suitable for audiences 16 and above.
            </p>
            <p>
              <span className="text-neutral-500">Audio: </span>
              English [Original], Spanish, French, German (Dolby Atmos)
            </p>
            <p>
              <span className="text-neutral-500">Subtitles: </span>
              English, Spanish, French, German, Simplified Chinese
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
