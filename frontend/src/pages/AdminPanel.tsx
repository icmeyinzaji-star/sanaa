import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle,
  XCircle,
  Eye,
  Music,
  Video,
  Users,
  TrendingUp,
  AlertTriangle,
  Search,
  Filter,
  Calendar,
  BarChart3,
  DollarSign,
  Play,
  Pause
} from 'lucide-react';
import api from '../services/api';

interface PendingContent {
  id: string;
  title: string;
  type: 'audio' | 'video';
  artist_name: string;
  submitted_at: string;
  cover_art_url?: string;
  thumbnail_url?: string;
  duration_seconds?: number;
  genre?: string;
  description?: string;
}

interface AdminStats {
  totalUsers: number;
  totalArtists: number;
  totalContent: number;
  pendingApprovals: number;
  totalStreams: number;
  totalRevenue: number;
  monthlyGrowth: number;
}

const AdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'content' | 'users' | 'analytics'>('overview');
  const [pendingContent, setPendingContent] = useState<PendingContent[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedContent, setSelectedContent] = useState<PendingContent | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'audio' | 'video'>('all');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const [statsResponse, pendingResponse] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/pending-content')
      ]);
      setStats(statsResponse.data);
      setPendingContent(pendingResponse.data);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (contentId: string, type: 'audio' | 'video') => {
    try {
      await api.post(`/${type}/approve/${contentId}`);
      setPendingContent(prev => prev.filter(item => item.id !== contentId));
      fetchAdminData(); // Refresh stats
    } catch (error) {
      console.error('Error approving content:', error);
    }
  };

  const handleReject = async (contentId: string, type: 'audio' | 'video') => {
    try {
      await api.post(`/${type}/reject/${contentId}`);
      setPendingContent(prev => prev.filter(item => item.id !== contentId));
      fetchAdminData(); // Refresh stats
    } catch (error) {
      console.error('Error rejecting content:', error);
    }
  };

  const filteredContent = pendingContent.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.artist_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || item.type === filterType;
    return matchesSearch && matchesType;
  });

  const StatCard: React.FC<{
    title: string;
    value: string | number;
    icon: React.ReactNode;
    trend?: string;
    color: string;
  }> = ({ title, value, icon, trend, color }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-400 text-sm font-medium">{title}</p>
          <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
          {trend && <p className="text-green-400 text-sm mt-1">{trend}</p>}
        </div>
        <div className={`p-3 rounded-lg ${color.replace('text-', 'bg-').replace('-500', '-500/20')}`}>
          {icon}
        </div>
      </div>
    </motion.div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-900/20 to-orange-900/20 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Admin Panel</h1>
              <p className="text-gray-400 mt-2">Manage content, users, and platform analytics</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-red-500/20 border border-red-500/30 px-3 py-1 rounded-full text-sm text-red-400">
                {stats?.pendingApprovals || 0} pending approvals
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Total Users"
              value={stats.totalUsers.toLocaleString()}
              icon={<Users className="w-6 h-6" />}
              trend="+5% this month"
              color="text-blue-500"
            />
            <StatCard
              title="Total Artists"
              value={stats.totalArtists.toLocaleString()}
              icon={<Music className="w-6 h-6" />}
              trend="+12% this month"
              color="text-purple-500"
            />
            <StatCard
              title="Total Streams"
              value={stats.totalStreams.toLocaleString()}
              icon={<Play className="w-6 h-6" />}
              trend="+18% this month"
              color="text-green-500"
            />
            <StatCard
              title="Total Revenue"
              value={`$${stats.totalRevenue.toFixed(2)}`}
              icon={<DollarSign className="w-6 h-6" />}
              trend="+15% this month"
              color="text-yellow-500"
            />
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 mb-8 bg-gray-900/50 p-1 rounded-lg">
          {[
            { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
            { id: 'content', label: 'Content Approval', icon: <AlertTriangle className="w-4 h-4" /> },
            { id: 'users', label: 'Users', icon: <Users className="w-4 h-4" /> },
            { id: 'analytics', label: 'Analytics', icon: <TrendingUp className="w-4 h-4" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-red-500 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Activity */}
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h3 className="text-xl font-bold mb-4">Recent Activity</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <p className="font-medium">Content Approved</p>
                    <p className="text-sm text-gray-400">"Afrobeat Masterpiece" by Artist X</p>
                  </div>
                  <span className="text-sm text-gray-500 ml-auto">2h ago</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="font-medium">New User Registration</p>
                    <p className="text-sm text-gray-400">john.doe@example.com</p>
                  </div>
                  <span className="text-sm text-gray-500 ml-auto">4h ago</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                    <Play className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="font-medium">High Stream Count</p>
                    <p className="text-sm text-gray-400">"Summer Vibes" reached 10K streams</p>
                  </div>
                  <span className="text-sm text-gray-500 ml-auto">6h ago</span>
                </div>
              </div>
            </div>

            {/* Platform Health */}
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h3 className="text-xl font-bold mb-4">Platform Health</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Server Status</span>
                  <span className="text-green-400 flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    Online
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Database</span>
                  <span className="text-green-400 flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    Healthy
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">CDN</span>
                  <span className="text-yellow-400 flex items-center gap-2">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                    Degraded
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">API Response Time</span>
                  <span className="text-green-400">120ms</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'content' && (
          <div className="space-y-6">
            {/* Filters */}
            <div className="flex gap-4 items-center">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search content..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-gray-900/50 border border-gray-800 rounded-lg pl-10 pr-4 py-2 text-white"
                />
              </div>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                className="bg-gray-900/50 border border-gray-800 rounded-lg px-4 py-2 text-white"
              >
                <option value="all">All Types</option>
                <option value="audio">Audio</option>
                <option value="video">Video</option>
              </select>
            </div>

            {/* Content List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredContent.map((content) => (
                <motion.div
                  key={content.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-4 border border-gray-800"
                >
                  <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-gray-800 flex items-center justify-center">
                    {content.cover_art_url || content.thumbnail_url ? (
                      <img
                        src={content.cover_art_url || content.thumbnail_url}
                        alt={content.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-gray-400">
                        {content.type === 'audio' ? <Music className="w-8 h-8" /> : <Video className="w-8 h-8" />}
                        <span className="text-sm">No preview</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium truncate">{content.title}</h4>
                    <p className="text-sm text-gray-400">by {content.artist_name}</p>
                    <p className="text-xs text-gray-500">
                      Submitted {new Date(content.submitted_at).toLocaleDateString()}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded text-xs ${
                        content.type === 'audio' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'
                      }`}>
                        {content.type}
                      </span>
                      {content.genre && (
                        <span className="px-2 py-1 rounded text-xs bg-gray-700 text-gray-300">
                          {content.genre}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        setSelectedContent(content);
                        setShowPreview(true);
                      }}
                      className="flex-1 bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      Preview
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleApprove(content.id, content.type)}
                      className="flex-1 bg-green-600 hover:bg-green-700 px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Approve
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleReject(content.id, content.type)}
                      className="flex-1 bg-red-600 hover:bg-red-700 px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>

            {filteredContent.length === 0 && (
              <div className="text-center py-12">
                <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-400">No pending content found</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
            <h3 className="text-xl font-bold mb-6">User Management</h3>
            <p className="text-gray-400">User management interface coming soon...</p>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
            <h3 className="text-xl font-bold mb-6">Analytics Dashboard</h3>
            <p className="text-gray-400">Detailed analytics dashboard coming soon...</p>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {showPreview && selectedContent && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gray-900 rounded-xl p-6 w-full max-w-2xl border border-gray-800"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Content Preview</h3>
              <button
                onClick={() => setShowPreview(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="aspect-video bg-gray-800 rounded-lg flex items-center justify-center">
                <div className="text-center text-gray-400">
                  {selectedContent.type === 'audio' ? <Music className="w-12 h-12 mx-auto mb-2" /> : <Video className="w-12 h-12 mx-auto mb-2" />}
                  <p>Preview not available</p>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-lg">{selectedContent.title}</h4>
                <p className="text-gray-400">by {selectedContent.artist_name}</p>
                {selectedContent.description && (
                  <p className="text-sm text-gray-300 mt-2">{selectedContent.description}</p>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    handleApprove(selectedContent.id, selectedContent.type);
                    setShowPreview(false);
                  }}
                  className="flex-1 bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg font-medium"
                >
                  Approve
                </button>
                <button
                  onClick={() => {
                    handleReject(selectedContent.id, selectedContent.type);
                    setShowPreview(false);
                  }}
                  className="flex-1 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg font-medium"
                >
                  Reject
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;