import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Calendar, Settings, LogOut, Film, Clock, Star } from 'lucide-react';

export default function Profile() {
  const { user, logout } = useAuth();

  const watchHistory = [
    { id: '1', title: 'Amazing Nature Documentary', thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400', progress: 75 },
    { id: '2', title: 'Tech Innovation 2024', thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400', progress: 30 },
    { id: '3', title: 'Cooking Masterclass', thumbnail: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400', progress: 100 },
  ];

  const favorites = [
    { id: '1', title: 'Amazing Nature Documentary', thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400', rating: 4.8 },
    { id: '4', title: 'Travel Adventures', thumbnail: 'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=400', rating: 4.6 },
  ];

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <div className="bg-gray-800/50 rounded-2xl p-8 mb-8">
          <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center">
              <User className="w-12 h-12 text-white" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl font-bold mb-2">{user?.full_name || 'Demo User'}</h1>
              <div className="flex flex-col md:flex-row items-center md:items-start space-y-2 md:space-y-0 md:space-x-4 text-gray-400">
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4" />
                  <span>{user?.email || 'demo@example.com'}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4" />
                  <span>Member since 2024</span>
                </div>
              </div>
              <div className="mt-4">
                <span className="px-4 py-2 bg-green-500/20 text-green-400 rounded-full text-sm font-medium">
                  Premium Member
                </span>
              </div>
            </div>
            <div className="flex space-x-3">
              <button className="p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors">
                <Settings className="w-5 h-5 text-gray-300" />
              </button>
              <button
                onClick={logout}
                className="p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
              >
                <LogOut className="w-5 h-5 text-gray-300" />
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-800/50 rounded-xl p-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-lg bg-red-500/20 flex items-center justify-center">
                <Film className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">24</p>
                <p className="text-gray-400">Videos Watched</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-800/50 rounded-xl p-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-lg bg-pink-500/20 flex items-center justify-center">
                <Clock className="w-6 h-6 text-pink-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">48h</p>
                <p className="text-gray-400">Watch Time</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-800/50 rounded-xl p-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                <Star className="w-6 h-6 text-yellow-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">12</p>
                <p className="text-gray-400">Favorites</p>
              </div>
            </div>
          </div>
        </div>

        {/* Watch History */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">Continue Watching</h2>
            <Link to="/browse" className="text-red-500 hover:text-red-400 transition-colors">
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {watchHistory.map((video) => (
              <Link
                key={video.id}
                to={`/watch/${video.id}`}
                className="group bg-gray-800/50 rounded-xl overflow-hidden hover:bg-gray-800 transition-colors"
              >
                <div className="relative aspect-video">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-700">
                    <div
                      className="h-full bg-red-500"
                      style={{ width: `${video.progress}%` }}
                    />
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-medium line-clamp-2">{video.title}</h3>
                  <p className="text-sm text-gray-400 mt-1">{video.progress}% complete</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Favorites */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">My Favorites</h2>
            <Link to="/browse" className="text-red-500 hover:text-red-400 transition-colors">
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {favorites.map((video) => (
              <Link
                key={video.id}
                to={`/watch/${video.id}`}
                className="group flex items-start space-x-4 bg-gray-800/50 rounded-xl p-4 hover:bg-gray-800 transition-colors"
              >
                <div className="relative w-32 aspect-video rounded-lg overflow-hidden flex-shrink-0">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium line-clamp-2">{video.title}</h3>
                  <div className="flex items-center space-x-1 text-sm text-gray-400 mt-2">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span>{video.rating}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
