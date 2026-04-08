import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search as SearchIcon, Play, Star, Clock, X } from 'lucide-react';

export default function Search() {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<typeof videos>([]);

  const videos = [
    { id: '1', title: 'Amazing Nature Documentary', thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400', duration: '1:45:30', rating: 4.8, category: 'Documentaries' },
    { id: '2', title: 'Tech Innovation 2024', thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400', duration: '2:10:15', rating: 4.9, category: 'Documentaries' },
    { id: '3', title: 'Cooking Masterclass', thumbnail: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400', duration: '1:30:00', rating: 4.7, category: 'TV Shows' },
    { id: '4', title: 'Travel Adventures', thumbnail: 'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=400', duration: '1:55:20', rating: 4.6, category: 'Documentaries' },
    { id: '5', title: 'Action Movie', thumbnail: 'https://images.unsplash.com/photo-1535016120720-40c646be5580?w=400', duration: '2:15:00', rating: 4.5, category: 'Movies' },
    { id: '6', title: 'Comedy Special', thumbnail: 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=400', duration: '1:20:00', rating: 4.4, category: 'Movies' },
  ];

  const popularSearches = ['Nature', 'Technology', 'Cooking', 'Travel', 'Action', 'Comedy'];

  const handleSearch = (searchQuery: string) => {
    setQuery(searchQuery);
    if (searchQuery.trim()) {
      const results = videos.filter(video =>
        video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        video.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Search Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Search Videos</h1>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <SearchIcon className="h-5 w-5 text-gray-500" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search for videos, categories, or topics..."
              className="w-full pl-12 pr-12 py-4 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-colors"
            />
            {query && (
              <button
                onClick={() => handleSearch('')}
                className="absolute inset-y-0 right-0 pr-4 flex items-center"
              >
                <X className="h-5 w-5 text-gray-500 hover:text-gray-400" />
              </button>
            )}
          </div>
        </div>

        {/* Popular Searches */}
        {!query && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Popular Searches</h2>
            <div className="flex flex-wrap gap-3">
              {popularSearches.map((search) => (
                <button
                  key={search}
                  onClick={() => handleSearch(search)}
                  className="px-4 py-2 bg-gray-800 rounded-full text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                >
                  {search}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Search Results */}
        {query && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">
                {searchResults.length} results for "{query}"
              </h2>
            </div>
            {searchResults.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {searchResults.map((video) => (
                  <Link
                    key={video.id}
                    to={`/watch/${video.id}`}
                    className="group relative rounded-xl overflow-hidden bg-gray-800"
                  >
                    <div className="aspect-video relative">
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <div className="flex items-center space-x-1 text-yellow-400">
                            <Star className="w-4 h-4 fill-current" />
                            <span className="text-sm font-medium">{video.rating}</span>
                          </div>
                          <div className="flex items-center space-x-1 text-gray-400">
                            <Clock className="w-4 h-4" />
                            <span className="text-sm">{video.duration}</span>
                          </div>
                        </div>
                        <h3 className="text-lg font-semibold line-clamp-2">{video.title}</h3>
                        <p className="text-sm text-gray-400 mt-1">{video.category}</p>
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                        <div className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center">
                          <Play className="w-8 h-8 text-white fill-current" />
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <SearchIcon className="w-16 h-16 mx-auto text-gray-600 mb-4" />
                <h3 className="text-xl font-semibold mb-2">No results found</h3>
                <p className="text-gray-400">
                  Try adjusting your search or browse our categories
                </p>
              </div>
            )}
          </div>
        )}

        {/* Browse All */}
        {!query && (
          <div>
            <h2 className="text-xl font-semibold mb-4">Browse All Videos</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((video) => (
                <Link
                  key={video.id}
                  to={`/watch/${video.id}`}
                  className="group relative rounded-xl overflow-hidden bg-gray-800"
                >
                  <div className="aspect-video relative">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="flex items-center space-x-1 text-yellow-400">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="text-sm font-medium">{video.rating}</span>
                        </div>
                        <div className="flex items-center space-x-1 text-gray-400">
                          <Clock className="w-4 h-4" />
                          <span className="text-sm">{video.duration}</span>
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold line-clamp-2">{video.title}</h3>
                      <p className="text-sm text-gray-400 mt-1">{video.category}</p>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                      <div className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center">
                        <Play className="w-8 h-8 text-white fill-current" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
