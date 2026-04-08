import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, Volume2, Star, TrendingUp, Clock, Film, Loader } from 'lucide-react';
import { apiService } from '../services/api';

interface VideoItem {
  id: string;
  title: string;
  thumbnail_url?: string;
  duration_seconds?: number;
  rating?: number;
}

export default function Home() {
  const [trending, setTrending] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const response = await apiService.recommendations.getTrending({ limit: 8 });
        setTrending(response.data?.data || []);
      } catch (error) {
        console.error('Error fetching trending:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrending();
  }, []);

  const categories = [
    { name: 'Movies', icon: Film, count: 245 },
    { name: 'TV Shows', icon: Play, count: 189 },
    { name: 'Documentaries', icon: TrendingUp, count: 120 },
    { name: 'Trending', icon: Star, count: 50 },
  ];

  const formatDuration = (seconds?: number): string => {
    if (!seconds) return '0:00';
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1920)',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-gray-950 via-gray-950/80 to-transparent" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Unlimited movies, TV shows, and more
            </h1>
            <p className="text-xl text-gray-300 mb-8">
              Watch anywhere. Cancel anytime. Ready to watch? Enter your email to create or restart your membership.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/browse"
                className="flex items-center justify-center space-x-2 px-8 py-4 bg-gradient-to-r from-red-500 to-pink-500 rounded-lg font-semibold text-lg hover:opacity-90 transition-opacity"
              >
                <Play className="w-6 h-6" />
                <span>Start Watching</span>
              </Link>
              <Link
                to="/listen"
                className="flex items-center justify-center space-x-2 px-8 py-4 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg font-semibold text-lg hover:opacity-90 transition-opacity"
              >
                <Volume2 className="w-6 h-6" />
                <span>Start Listening</span>
              </Link>
              <Link
                to="/register"
                className="flex items-center justify-center px-8 py-4 bg-white/10 backdrop-blur-sm rounded-lg font-semibold text-lg hover:bg-white/20 transition-colors"
              >
                Sign Up Free
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold mb-8">Browse by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <Link
                  key={category.name}
                  to="/browse"
                  className="group p-6 bg-gray-800/50 rounded-xl border border-gray-700 hover:border-red-500/50 hover:bg-gray-800 transition-all"
                >
                  <Icon className="w-10 h-10 text-red-500 mb-4 group-hover:scale-110 transition-transform" />
                  <h3 className="text-xl font-semibold mb-2">{category.name}</h3>
                  <p className="text-gray-400">{category.count} titles</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Videos Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Featured Videos</h2>
            <Link
              to="/browse"
              className="flex items-center space-x-2 text-red-500 hover:text-red-400 transition-colors"
            >
              <span>View All</span>
              <TrendingUp className="w-5 h-5" />
            </Link>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader className="w-8 h-8 animate-spin text-red-500" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {trending.map((video) => (
                <Link
                  key={video.id}
                  to={`/watch/${video.id}`}
                  className="group relative rounded-xl overflow-hidden bg-gray-800"
                >
                  <div className="aspect-video relative">
                    <img
                      src={video.thumbnail_url || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400'}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="flex items-center space-x-1 text-yellow-400">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="text-sm font-medium">{video.rating || 0}</span>
                        </div>
                        <div className="flex items-center space-x-1 text-gray-400">
                          <Clock className="w-4 h-4" />
                          <span className="text-sm">{formatDuration(video.duration_seconds)}</span>
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold line-clamp-2">{video.title}</h3>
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
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-red-500/10 to-pink-500/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to watch?</h2>
          <p className="text-xl text-gray-300 mb-8">
            Join millions of viewers enjoying unlimited content. Start your free trial today.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-red-500 to-pink-500 rounded-lg font-semibold text-lg hover:opacity-90 transition-opacity"
          >
            Get Started
          </Link>
        </div>
      </section>
    </div>
  );
}
