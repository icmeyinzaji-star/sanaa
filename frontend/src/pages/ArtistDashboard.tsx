import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Upload,
  TrendingUp,
  Users,
  DollarSign,
  Play,
  Music,
  BarChart3,
  Calendar,
  Eye,
  Heart,
  Download,
  Settings,
  Plus,
  Trash2
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { Link, useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import toast from 'react-hot-toast';

interface ArtistStats {
  artist_id: string;
  stage_name: string;
  total_streams: number;
  total_earnings: number;
  total_audio: number;
  total_video: number;
  total_audio_plays: number;
  total_video_plays: number;
  total_favorites: number;
}

interface AudioTrack {
  id: string;
  title: string;
  description?: string;
  file_url: string;
  thumbnail_url?: string;
  duration_seconds: number;
  is_published: boolean;
  created_at: string;
}

interface ArtistProfile {
  id: string;
  stage_name: string;
  bio?: string;
  verified: boolean;
}

interface UploadFormData {
  title: string;
  description: string;
  genre: string;
  coverArt: File | null;
  audioFile: File | null;
}

interface VideoUploadFormData {
  title: string;
  description: string;
  genre: string;
  videoFile: File | null;
  thumbnail: File | null;
  director: string;
  releaseYear: string;
  language: string;
  country: string;
  isPremium: boolean;
}

const ArtistDashboard: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [stats, setStats] = useState<ArtistStats | null>(null);
  const [tracks, setTracks] = useState<AudioTrack[]>([]);
  const [artistProfile, setArtistProfile] = useState<ArtistProfile | null>(null);
  const [profileChecked, setProfileChecked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creatingProfile, setCreatingProfile] = useState(false);
  const [uploadForm, setUploadForm] = useState<UploadFormData>({
    title: '',
    description: '',
    genre: '',
    coverArt: null,
    audioFile: null
  });
  const [uploading, setUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadType, setUploadType] = useState<'audio' | 'video'>('audio');
  const [showVideoUploadModal, setShowVideoUploadModal] = useState(false);
  const [videoForm, setVideoForm] = useState<VideoUploadFormData>({
    title: '',
    description: '',
    genre: '',
    videoFile: null,
    thumbnail: null,
    director: '',
    releaseYear: '',
    language: '',
    country: '',
    isPremium: false,
  });
  const [videoUploading, setVideoUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'uploads' | 'analytics' | 'earnings'>('overview');
  const [artistForm, setArtistForm] = useState({
    stage_name: '',
    bio: ''
  });

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    checkArtistProfile();
  }, [isAuthenticated]);





  const checkArtistProfile = async () => {
    console.log('checkArtistProfile called');
    setLoading(true);
    try {
      console.log('Fetching artist profile...');
      const response = await apiService.artists.getProfile();
      const artistData = response.data.data;
      console.log('Artist profile fetched successfully:', response.data);
      setArtistProfile(artistData);
      setProfileChecked(true);
      await fetchArtistStats(artistData.id);
    } catch (error: any) {
      console.error('Error fetching artist profile:', error);
      console.log('Error status:', error.response?.status);
      // If 404, artist profile doesn't exist - show create form
      if (error.response?.status === 404) {
        setArtistProfile(null);
        setProfileChecked(true);
      } else {
        // Other error - still show create form but log the error
        setArtistProfile(null);
        setProfileChecked(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchArtistStats = async (artistId?: string) => {
    console.log('fetchArtistStats called with artistId:', artistId);
    if (!artistId && artistProfile) {
      artistId = artistProfile.id;
      console.log('Using artistProfile.id:', artistId);
    }

    if (!artistId) {
      console.error('No artist ID available for fetching stats');
      setLoading(false);
      return;
    }

    console.log('Fetching dashboard stats for artist:', artistId);
    try {
      const [statsResponse, tracksResponse] = await Promise.all([
        apiService.artists.getDashboard(artistId),
        apiService.artists.getTracks(artistId)
      ]);
      
      const statsData = statsResponse.data.data;
      console.log('Dashboard stats received:', statsResponse.data);
      setStats(statsData);
      
      const tracksData = tracksResponse.data.data || [];
      console.log('Tracks received:', tracksData);
      if (tracksData.length > 0) {
        console.log('First track thumbnail_url:', tracksData[0].thumbnail_url);
      }
      
      // Fetch thumbnails through proxy and convert to data URLs
      const processedTracks = await Promise.all(
        tracksData.map(async (track: AudioTrack) => {
          if (!track.thumbnail_url) return track;
          
          try {
            const proxyUrl = `http://localhost:3000/api/v1/image-proxy?url=${encodeURIComponent(track.thumbnail_url)}`;
            const response = await fetch(proxyUrl);
            const data = await response.json();
            return { ...track, thumbnail_url: data.url };
          } catch (err) {
            console.error('Failed to fetch thumbnail:', err);
            return track;
          }
        })
      );
      
      setTracks(processedTracks);
    } catch (error) {
      console.error('Error fetching artist stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateArtistProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!artistForm.stage_name.trim()) return;

    setCreatingProfile(true);
    try {
      const response = await apiService.artists.createProfile({
        stage_name: artistForm.stage_name,
        bio: artistForm.bio,
      });

      const createdArtist = response.data.data;
      console.log('Artist profile created:', { success: true, data: createdArtist, message: "Artist profile created successfully" });
      setArtistProfile(createdArtist);
      fetchArtistStats(createdArtist.id);

      toast.success('Artist profile created successfully! 🎨');
    } catch (error: any) {
      console.error('Error creating artist profile:', error);

      // If profile already exists, try to fetch it instead
      if (error?.response?.data?.message?.includes('already exists')) {
        console.log('Profile already exists, fetching existing profile...');
        try {
          const existingProfile = await apiService.artists.getProfile();
          console.log('Existing profile fetched:', existingProfile.data);
          setArtistProfile(existingProfile.data);
          fetchArtistStats(existingProfile.data.id);
          toast.success('Artist profile loaded! 🎨');
        } catch (fetchError) {
          console.error('Error fetching existing profile:', fetchError);
          toast.error('Failed to load existing artist profile');
        }
      } else {
        toast.error(error?.response?.data?.message || 'Failed to create artist profile');
      }
    } finally {
      setCreatingProfile(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!uploadForm.audioFile || !uploadForm.title) return;

    setUploading(true);
    try {
      console.log('Starting upload:', { title: uploadForm.title, genre: uploadForm.genre });
      
      const formData = new FormData();
      formData.append('title', uploadForm.title);
      formData.append('description', uploadForm.description);
      formData.append('genre', uploadForm.genre);
      formData.append('audio', uploadForm.audioFile);
      if (uploadForm.coverArt) {
        formData.append('coverArt', uploadForm.coverArt);
      }

      console.log('Sending upload request...');
      const response = await apiService.audio.upload(formData);
      console.log('Upload response:', response);

      if (response.data?.success !== false) {
        setShowUploadModal(false);
        setUploadForm({
          title: '',
          description: '',
          genre: '',
          coverArt: null,
          audioFile: null
        });
        fetchArtistStats();
      }
    } catch (error: any) {
      console.error('Error uploading track:', error);
      if (error?.response?.status === 401) {
        navigate('/login');
      } else if (error?.response?.status === 400) {
        toast.error(error?.response?.data?.message || 'Please check your input and try again');
      } else {
        toast.error(error?.response?.data?.message || 'Failed to upload track. Please try again.');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleVideoUpload = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!videoForm.videoFile || !videoForm.title) return;

    setVideoUploading(true);
    try {
      const formData = new FormData();
      formData.append('title', videoForm.title);
      formData.append('description', videoForm.description);
      formData.append('genre', videoForm.genre);
      formData.append('video', videoForm.videoFile);
      if (videoForm.thumbnail) {
        formData.append('thumbnail', videoForm.thumbnail);
      }
      if (videoForm.director) formData.append('director', videoForm.director);
      if (videoForm.releaseYear) formData.append('release_year', videoForm.releaseYear);
      if (videoForm.language) formData.append('language', videoForm.language);
      if (videoForm.country) formData.append('country', videoForm.country);
      formData.append('is_premium', videoForm.isPremium.toString());

      const response = await apiService.videoUpload.upload(formData);
      console.log('Upload response:', response);

      if (response.data?.success !== false) {
        setShowVideoUploadModal(false);
        setVideoForm({
          title: '',
          description: '',
          genre: '',
          videoFile: null,
          thumbnail: null,
          director: '',
          releaseYear: '',
          language: '',
          country: '',
          isPremium: false,
        });
        toast.success('Video uploaded successfully!');
      }
    } catch (error: any) {
      console.error('Error uploading video:', error);
      toast.error(error?.response?.data?.message || 'Failed to upload video');
    } finally {
      setVideoUploading(false);
    }
  };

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
      className={`bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800`}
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
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-4">Please login to access your artist dashboard.</p>
          <Link
            to="/login"
            className="bg-purple-500 hover:bg-purple-600 px-6 py-2 rounded-lg font-medium transition-colors"
          >
            Login
          </Link>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center p-8">
          <h1 className="text-3xl font-bold mb-4">Artist Dashboard</h1>
          <p className="text-gray-400 mb-6">Please login to access your artist dashboard.</p>
          <Link to="/login" className="inline-block px-6 py-3 bg-purple-500 rounded-lg font-medium hover:bg-purple-600">
            Login
          </Link>
        </div>
      </div>
    );
  }

  // Show create profile form if no artist profile exists and we've checked

  if (artistProfile === null && profileChecked && !loading) {

    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full mx-4"
        >
          <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-lg p-8">
            <div className="text-center mb-8">
              <Music className="w-16 h-16 text-purple-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Create Artist Profile</h2>
              <p className="text-gray-400">
                To upload music and access your dashboard, you need to create an artist profile first.
              </p>
            </div>

            <form onSubmit={handleCreateArtistProfile} className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Stage Name *</label>
                <input
                  type="text"
                  value={artistForm.stage_name}
                  onChange={(e) => setArtistForm({ ...artistForm, stage_name: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500"
                  placeholder="Your artist name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Bio</label>
                <textarea
                  value={artistForm.bio}
                  onChange={(e) => setArtistForm({ ...artistForm, bio: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500 h-24 resize-none"
                  placeholder="Tell fans about yourself..."
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={creatingProfile || !artistForm.stage_name.trim()}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {creatingProfile ? 'Creating Profile...' : 'Create Artist Profile'}
              </motion.button>
            </form>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-900/20 to-pink-900/20 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Artist Dashboard</h1>
              <p className="text-gray-400 mt-2">Manage your music and track your success</p>
            </div>
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowVideoUploadModal(true)}
                className="bg-pink-500 hover:bg-pink-600 px-6 py-3 rounded-lg font-medium flex items-center gap-2"
              >
                <Upload className="w-5 h-5" />
                Upload Video
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowUploadModal(true)}
                className="bg-gradient-to-r from-purple-500 to-pink-500 px-6 py-3 rounded-lg font-medium flex items-center gap-2"
              >
                <Music className="w-5 h-5" />
                Upload Track
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Total Streams"
              value={stats.total_streams.toLocaleString()}
              icon={<Play className="w-6 h-6" />}
              color="text-blue-500"
            />
            <StatCard
              title="Total Earnings"
              value={`$${stats.total_earnings.toFixed(2)}`}
              icon={<DollarSign className="w-6 h-6" />}
              color="text-green-500"
            />
            <StatCard
              title="Total Audio"
              value={stats.total_audio.toLocaleString()}
              icon={<TrendingUp className="w-6 h-6" />}
              color="text-purple-500"
            />
            <StatCard
              title="Total Video"
              value={stats.total_video.toLocaleString()}
              icon={<BarChart3 className="w-6 h-6" />}
              color="text-pink-500"
            />
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 mb-8 bg-gray-900/50 p-1 rounded-lg">
          {[
            { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
            { id: 'uploads', label: 'My Uploads', icon: <Music className="w-4 h-4" /> },
            { id: 'analytics', label: 'Analytics', icon: <TrendingUp className="w-4 h-4" /> },
            { id: 'earnings', label: 'Earnings', icon: <DollarSign className="w-4 h-4" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-purple-500 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && stats && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Top Tracks */}
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Music className="w-5 h-5" />
                Top Tracks
              </h3>
              <div className="space-y-4">
                {tracks.length === 0 ? (
                  <p className="text-gray-400">No tracks yet. Upload your first track!</p>
                ) : (
                  tracks.slice(0, 5).map((track, index) => (
                    <div key={track.id} className="flex items-center gap-4">
<div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-700 flex-shrink-0">
                      {track.thumbnail_url ? (
                        <img 
                          src={track.thumbnail_url} 
                          alt={track.title} 
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-purple-500/20">
                          <Music className="w-4 h-4 text-purple-500" />
                        </div>
                      )}
                    </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{track.title}</p>
                        <p className="text-sm text-gray-400">
                          {track.is_published ? 'Published' : 'Draft'}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Recent Uploads */}
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Recent Uploads
              </h3>
              <div className="space-y-4">
                {tracks.length === 0 ? (
                  <p className="text-gray-400">No uploads yet. Upload your first track!</p>
                ) : (
                  tracks.map((track) => (
                    <div key={track.id} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{track.title}</p>
                        <p className="text-sm text-gray-400">
                          {new Date(track.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs ${
                        track.is_published 
                          ? 'bg-green-500/20 text-green-400' 
                          : 'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {track.is_published ? 'Published' : 'Draft'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'uploads' && (
          <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">My Uploads</h3>
              <button
                onClick={() => setShowUploadModal(true)}
                className="bg-purple-500 hover:bg-purple-600 px-4 py-2 rounded-lg text-sm font-medium"
              >
                Upload New Track
              </button>
            </div>
{tracks.length === 0 ? (
              <p className="text-gray-400 text-center py-8">No tracks uploaded yet. Upload your first track!</p>
            ) : (
              <div className="space-y-3">
                {tracks.map((track) => (
                  <div key={track.id} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-700 flex-shrink-0">
                      {track.thumbnail_url ? (
                        <img src={track.thumbnail_url} alt={track.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-purple-500/20">
                          <Music className="w-4 h-4 text-purple-500" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{track.title}</p>
                        <p className="text-sm text-gray-400">
                          {new Date(track.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs ${
                        track.is_published 
                          ? 'bg-green-500/20 text-green-400' 
                          : 'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {track.is_published ? 'Published' : 'Draft'}
                      </span>
                    </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
            <h3 className="text-xl font-bold mb-6">Analytics</h3>
            <p className="text-gray-400">Detailed analytics dashboard coming soon...</p>
          </div>
        )}

        {activeTab === 'earnings' && (
          <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
            <h3 className="text-xl font-bold mb-6">Earnings</h3>
            <p className="text-gray-400">Earnings breakdown and payout history coming soon...</p>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gray-900 rounded-xl p-6 w-full max-w-md border border-gray-800"
          >
            <h3 className="text-xl font-bold mb-4">Upload New Track</h3>
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Track Title</label>
                <input
                  type="text"
                  value={uploadForm.title}
                  onChange={(e) => setUploadForm(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={uploadForm.description}
                  onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white h-20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Genre</label>
                <select
                  value={uploadForm.genre}
                  onChange={(e) => setUploadForm(prev => ({ ...prev, genre: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                >
                  <option value="">Select genre</option>
                  <option value="Afrobeat">Afrobeat</option>
                  <option value="Highlife">Highlife</option>
                  <option value="Soukous">Soukous</option>
                  <option value="Hip Hop">Hip Hop</option>
                  <option value="R&B">R&B</option>
                  <option value="Reggae">Reggae</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Cover Art</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setUploadForm(prev => ({ ...prev, coverArt: e.target.files?.[0] || null }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Audio File</label>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={(e) => setUploadForm(prev => ({ ...prev, audioFile: e.target.files?.[0] || null }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="flex-1 bg-purple-500 hover:bg-purple-600 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium"
                >
                  {uploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Video Upload Modal */}
      {showVideoUploadModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gray-900 rounded-xl p-6 w-full max-w-lg border border-gray-800 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-xl font-bold mb-4">Upload New Video</h3>
            <form onSubmit={handleVideoUpload} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Video Title *</label>
                <input
                  type="text"
                  value={videoForm.title}
                  onChange={(e) => setVideoForm(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={videoForm.description}
                  onChange={(e) => setVideoForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white h-20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Genre</label>
                  <select
                    value={videoForm.genre}
                    onChange={(e) => setVideoForm(prev => ({ ...prev, genre: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                  >
                    <option value="">Select genre</option>
                    <option value="Music">Music</option>
                    <option value="Film">Film</option>
                    <option value="Documentary">Documentary</option>
                    <option value="Series">Series</option>
                    <option value="Comedy">Comedy</option>
                    <option value="Drama">Drama</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Language</label>
                  <select
                    value={videoForm.language}
                    onChange={(e) => setVideoForm(prev => ({ ...prev, language: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                  >
                    <option value="">Select</option>
                    <option value="fr">French</option>
                    <option value="en">English</option>
                    <option value="sw">Swahili</option>
                    <option value="lingala">Lingala</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Director</label>
                  <input
                    type="text"
                    value={videoForm.director}
                    onChange={(e) => setVideoForm(prev => ({ ...prev, director: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Release Year</label>
                  <input
                    type="number"
                    value={videoForm.releaseYear}
                    onChange={(e) => setVideoForm(prev => ({ ...prev, releaseYear: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                    min="1900"
                    max="2030"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Country</label>
                <select
                  value={videoForm.country}
                  onChange={(e) => setVideoForm(prev => ({ ...prev, country: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                >
                  <option value="">Select country</option>
                  <option value="CD">DR Congo</option>
                  <option value="CG">Republic of Congo</option>
                  <option value="SN">Senegal</option>
                  <option value="CI">Ivory Coast</option>
                  <option value="GH">Ghana</option>
                  <option value="NG">Nigeria</option>
                  <option value="KE">Kenya</option>
                  <option value="ZA">South Africa</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isPremium"
                  checked={videoForm.isPremium}
                  onChange={(e) => setVideoForm(prev => ({ ...prev, isPremium: e.target.checked }))}
                  className="w-4 h-4 rounded bg-gray-800 border-gray-700"
                />
                <label htmlFor="isPremium" className="text-sm font-medium">Premium content (paid)</label>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Thumbnail Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setVideoForm(prev => ({ ...prev, thumbnail: e.target.files?.[0] || null }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Video File *</label>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => setVideoForm(prev => ({ ...prev, videoFile: e.target.files?.[0] || null }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                  required
                />
                <p className="text-xs text-gray-400 mt-1">Max size: 5GB. Supported: mp4, webm, mov, avi</p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowVideoUploadModal(false)}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={videoUploading}
                  className="flex-1 bg-pink-500 hover:bg-pink-600 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium"
                >
                  {videoUploading ? 'Uploading...' : 'Upload Video'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ArtistDashboard;