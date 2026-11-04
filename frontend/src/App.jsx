import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { api } from './services/api';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import MovieRow from './components/MovieRow';
import MovieModal from './components/MovieModal';
import VideoPlayer from './components/VideoPlayer';
import AuthModal from './components/AuthModal';
import ProfileModal from './components/ProfileModal';
import MyListPage from './pages/MyListPage';
import SearchPage from './pages/SearchPage';
import Footer from './components/Footer';

function NetflixContent() {
  const [feed, setFeed] = useState([]);
  const [featured, setFeatured] = useState(null);
  const [loading, setLoading] = useState(true);

  // Navigation and active states
  const [activeTab, setActiveTab] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  // Modals & Player state
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [playingMovie, setPlayingMovie] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const { user } = useAuth();

  // Load feed and featured title
  useEffect(() => {
    async function loadFeed() {
      try {
        setLoading(true);
        const [feedData, featuredData] = await Promise.all([
          api.getFeed(),
          api.getFeatured()
        ]);
        setFeed(feedData);
        setFeatured(featuredData);
      } catch (err) {
        console.error('Failed to load feed:', err);
      } finally {
        setLoading(false);
      }
    }
    loadFeed();
  }, []);

  // Handle Search with debounce
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const results = await api.searchMovies(searchQuery);
        setSearchResults(results);
      } catch (err) {
        console.error('Search error:', err);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Handle play action - require auth or allow instant playback
  const handlePlayMovie = (movie) => {
    setPlayingMovie(movie);
  };

  return (
    <div className="min-h-screen bg-[#141414] text-white flex flex-col justify-between selection:bg-[#E50914] selection:text-white">
      {/* Fullscreen Video Player Mode */}
      {playingMovie ? (
        <VideoPlayer
          movie={playingMovie}
          onClose={() => setPlayingMovie(null)}
        />
      ) : (
        <>
          {/* Main Top Navigation */}
          <Navbar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onOpenProfiles={() => setIsProfileModalOpen(true)}
            onSearch={setSearchQuery}
            searchQuery={searchQuery}
          />

          <main className="flex-grow">
            {/* Condition 1: Active Search */}
            {searchQuery.trim() ? (
              <SearchPage
                query={searchQuery}
                results={searchResults}
                onSelectMovie={setSelectedMovie}
                onPlay={handlePlayMovie}
              />
            ) : activeTab === 'mylist' ? (
              /* Condition 2: My List Tab */
              <MyListPage
                onSelectMovie={setSelectedMovie}
                onPlay={handlePlayMovie}
                onBrowseHome={() => setActiveTab('home')}
              />
            ) : (
              /* Condition 3: Browse Home / TV / Movies / Popular */
              <>
                {/* Hero Billboard Banner */}
                {featured && (
                  <HeroBanner
                    movie={featured}
                    onPlay={handlePlayMovie}
                    onSelectMovie={setSelectedMovie}
                  />
                )}

                {/* Filtered Rows based on active tab */}
                <div className="relative -mt-16 md:-mt-24 z-20 space-y-2 md:space-y-4">
                  {loading ? (
                    <div className="flex justify-center py-20">
                      <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  ) : (
                    feed
                      .filter((row) => {
                        if (activeTab === 'tv') {
                          return row.id === 'originals' || row.id === 'trending';
                        }
                        if (activeTab === 'movies') {
                          return row.id === 'action' || row.id === 'scifi' || row.id === 'top-rated';
                        }
                        if (activeTab === 'popular') {
                          return row.id === 'trending' || row.id === 'top-rated';
                        }
                        return true;
                      })
                      .map((row) => (
                        <MovieRow
                          key={row.id}
                          title={row.title}
                          movies={row.items}
                          onSelectMovie={setSelectedMovie}
                          onPlay={handlePlayMovie}
                        />
                      ))
                  )}
                </div>
              </>
            )}
          </main>

          <Footer />

          {/* Detailed Movie Modal */}
          {selectedMovie && (
            <MovieModal
              movie={selectedMovie}
              onClose={() => setSelectedMovie(null)}
              onPlay={handlePlayMovie}
            />
          )}

          {/* Authentication Modal */}
          <AuthModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
          />

          {/* Profile Switcher Modal */}
          <ProfileModal
            isOpen={isProfileModalOpen}
            onClose={() => setIsProfileModalOpen(false)}
          />
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NetflixContent />
    </AuthProvider>
  );
}
