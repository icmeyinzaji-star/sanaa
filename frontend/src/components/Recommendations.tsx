import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Heart, Plus, Clock, TrendingUp, Sparkles } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';

interface Recommendation {
  id: string;
  title: string;
  cover_url?: string;
  artist_name?: string;
  content_type: 'audio' | 'video';
  score: number;
  reason: string;
}

interface RecommendationsProps {
  onPlay?: (item: Recommendation) => void;
  onAddToQueue?: (item: Recommendation) => void;
  onLike?: (item: Recommendation) => void;
}

const Recommendations: React.FC<RecommendationsProps> = ({
  onPlay,
  onAddToQueue,
  onLike
}) => {
  const { user } = useAuthStore();
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'audio' | 'video'>('all');

  useEffect(() => {
    if (user) {
      fetchRecommendations();
    }
  }, [user]);

  const fetchRecommendations = async () => {
    try {
      const response = await api.get('/recommendations');
      setRecommendations(response.data);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRecommendations = recommendations.filter(rec => {
    if (activeTab === 'all') return true;
    return rec.content_type === activeTab;
  });

  const RecommendationCard: React.FC<{ item: Recommendation; index: number }> = ({ item, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="group bg-gray-900/50 backdrop-blur-sm rounded-xl p-4 border border-gray-800 hover:border-purple-500/50 transition-all duration-300"
    >
      <div className="flex items-center gap-4">
        {/* Cover Art */}
        <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
          {item.cover_url ? (
            <img
              src={item.cover_url}
              alt={item.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
              {item.content_type === 'audio' ? (
                <Play className="w-6 h-6 text-white" />
              ) : (
                <div className="w-6 h-4 bg-white rounded-sm"></div>
              )}
            </div>
          )}

          {/* Play Button Overlay */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onPlay?.(item)}
            className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
          >
            <Play className="w-6 h-6 text-white fill-current" />
          </motion.button>
        </div>

        {/* Content Info */}
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-white truncate group-hover:text-purple-400 transition-colors">
            {item.title}
          </h4>
          {item.artist_name && (
            <p className="text-sm text-gray-400 truncate">{item.artist_name}</p>
          )}
          <div className="flex items-center gap-2 mt-1">
            <span className={`px-2 py-0.5 rounded text-xs ${
              item.content_type === 'audio'
                ? 'bg-purple-500/20 text-purple-400'
                : 'bg-blue-500/20 text-blue-400'
            }`}>
              {item.content_type}
            </span>
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Sparkles className="w-3 h-3" />
              <span>{Math.round(item.score * 100)}% match</span>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-1">{item.reason}</p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onLike?.(item)}
            className="p-2 text-gray-400 hover:text-red-400 transition-colors"
          >
            <Heart className="w-4 h-4" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onAddToQueue?.(item)}
            className="p-2 text-gray-400 hover:text-white transition-colors"
          >
            <Plus className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-6">
          <Sparkles className="w-6 h-6 text-purple-500" />
          <h2 className="text-2xl font-bold">Recommended for You</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-gray-900/50 rounded-xl p-4 border border-gray-800 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gray-700 rounded-lg"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-700 rounded w-1/2"></div>
                  <div className="h-3 bg-gray-700 rounded w-1/4"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-purple-500" />
          <h2 className="text-2xl font-bold">Recommended for You</h2>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-900/50 p-1 rounded-lg">
          {[
            { id: 'all', label: 'All' },
            { id: 'audio', label: 'Music' },
            { id: 'video', label: 'Videos' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-purple-500 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Recommendations Grid */}
      {filteredRecommendations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRecommendations.map((item, index) => (
            <RecommendationCard key={item.id} item={item} index={index} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Sparkles className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-400 mb-2">No recommendations yet</p>
          <p className="text-sm text-gray-500">
            Start listening to music or watching videos to get personalized recommendations
          </p>
        </div>
      )}

      {/* Refresh Button */}
      <div className="text-center">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={fetchRecommendations}
          className="bg-gray-800 hover:bg-gray-700 px-6 py-3 rounded-lg text-sm font-medium flex items-center gap-2 mx-auto"
        >
          <TrendingUp className="w-4 h-4" />
          Refresh Recommendations
        </motion.button>
      </div>
    </div>
  );
};

export default Recommendations;