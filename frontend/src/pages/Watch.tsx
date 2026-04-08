import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play, Pause, Volume2, VolumeX, Maximize, ArrowLeft, Star, Clock, Heart, Share2 } from 'lucide-react';

export default function Watch() {
  const { id } = useParams<{ id: string }>();
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isMuted, setIsMuted] = React.useState(false);

  // Mock video data
  const video = {
    id: id || '1',
    title: 'Amazing Nature Documentary',
    description: 'Explore the breathtaking beauty of nature in this stunning documentary. From majestic mountains to serene oceans, discover the wonders of our planet.',
    thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920',
    duration: '1:45:30',
    rating: 4.8,
    views: '1.2M',
    category: 'Documentaries',
    releaseDate: '2024',
  };

  const relatedVideos = [
    { id: '2', title: 'Tech Innovation 2024', thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400', duration: '2:10:15', rating: 4.9 },
    { id: '3', title: 'Cooking Masterclass', thumbnail: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400', duration: '1:30:00', rating: 4.7 },
    { id: '4', title: 'Travel Adventures', thumbnail: 'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=400', duration: '1:55:20', rating: 4.6 },
  ];

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Video Player */}
      <div className="relative bg-black">
        <div className="max-w-7xl mx-auto">
          <div className="relative aspect-video">
            <img
              src={video.thumbnail}
              alt={video.title}
              className="w-full h-full object-cover"
            />
            {/* Player Controls Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent">
              {/* Top Bar */}
              <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between">
                <Link
                  to="/browse"
                  className="flex items-center space-x-2 text-white hover:text-gray-300 transition-colors"
                >
                  <ArrowLeft className="w-6 h-6" />
                  <span>Back to Browse</span>
                </Link>
              </div>

              {/* Center Play Button */}
              <div className="absolute inset-0 flex items-center justify-center">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors"
                >
                  {isPlaying ? (
                    <Pause className="w-10 h-10 text-white" />
                  ) : (
                    <Play className="w-10 h-10 text-white fill-current" />
                  )}
                </button>
              </div>

              {/* Bottom Controls */}
              <div className="absolute bottom-0 left-0 right-0 p-4">
                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="h-1 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-500 transition-all duration-300"
                      style={{ width: '0%' }}
                    />
                  </div>
                  <div className="flex items-center justify-between mt-2 text-sm text-gray-400">
                    <span>0:00</span>
                    <span>{video.duration}</span>
                  </div>
                </div>

                {/* Control Buttons */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <button
                      type="button"
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="p-2 text-white hover:text-gray-300 transition-colors"
                      title={isPlaying ? "Pause" : "Play"}
                    >
                      {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsMuted(!isMuted)}
                      className="p-2 text-white hover:text-gray-300 transition-colors"
                      title={isMuted ? "Unmute" : "Mute"}
                    >
                      {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                    </button>
                  </div>
                  <div className="flex items-center space-x-4">
                    <button
                      type="button"
                      className="p-2 text-white hover:text-gray-300 transition-colors"
                      title="Like"
                    >
                      <Heart className="w-6 h-6" />
                    </button>
                    <button
                      type="button"
                      className="p-2 text-white hover:text-gray-300 transition-colors"
                      title="Share"
                    >
                      <Share2 className="w-6 h-6" />
                    </button>
                    <button
                      type="button"
                      className="p-2 text-white hover:text-gray-300 transition-colors"
                      title="Fullscreen"
                    >
                      <Maximize className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Video Info */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <h1 className="text-3xl font-bold mb-4">{video.title}</h1>
            <div className="flex items-center space-x-4 mb-6">
              <div className="flex items-center space-x-1 text-yellow-400">
                <Star className="w-5 h-5 fill-current" />
                <span className="font-medium">{video.rating}</span>
              </div>
              <div className="flex items-center space-x-1 text-gray-400">
                <Clock className="w-5 h-5" />
                <span>{video.duration}</span>
              </div>
              <span className="text-gray-400">{video.views} views</span>
              <span className="text-gray-400">{video.releaseDate}</span>
            </div>
            <div className="flex items-center space-x-2 mb-6">
              <span className="px-3 py-1 bg-gray-800 rounded-full text-sm text-gray-300">
                {video.category}
              </span>
            </div>
            <p className="text-gray-300 text-lg leading-relaxed">{video.description}</p>
          </div>

          {/* Related Videos */}
          <div>
            <h2 className="text-xl font-bold mb-4">Related Videos</h2>
            <div className="space-y-4">
              {relatedVideos.map((relatedVideo) => (
                <Link
                  key={relatedVideo.id}
                  to={`/watch/${relatedVideo.id}`}
                  className="flex items-start space-x-3 group"
                >
                  <div className="relative w-40 aspect-video rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={relatedVideo.thumbnail}
                      alt={relatedVideo.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/80 rounded text-xs text-white">
                      {relatedVideo.duration}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium line-clamp-2 group-hover:text-red-500 transition-colors">
                      {relatedVideo.title}
                    </h3>
                    <div className="flex items-center space-x-1 text-sm text-gray-400 mt-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span>{relatedVideo.rating}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
