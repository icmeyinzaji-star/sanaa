import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat,
  Shuffle,
  Heart,
  ListMusic,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';

interface AudioPlayerProps {
  audio: {
    id: string;
    title: string;
    artist_name: string;
    cover_art_url?: string;
    audio_url: string;
    duration_seconds?: number;
  };
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isRepeat: boolean;
  isShuffle: boolean;
  isFavorite: boolean;
  onPlayPause: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (volume: number) => void;
  onMuteToggle: () => void;
  onRepeatToggle: () => void;
  onShuffleToggle: () => void;
  onFavoriteToggle: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onExpand: () => void;
  isExpanded: boolean;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({
  audio,
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  isRepeat,
  isShuffle,
  isFavorite,
  onPlayPause,
  onSeek,
  onVolumeChange,
  onMuteToggle,
  onRepeatToggle,
  onShuffleToggle,
  onFavoriteToggle,
  onNext,
  onPrevious,
  onExpand,
  isExpanded,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (progressRef.current) {
      const rect = progressRef.current.getBoundingClientRect();
      const percent = (e.clientX - rect.left) / rect.width;
      onSeek(percent * duration);
    }
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={`fixed bottom-0 left-0 right-0 bg-gradient-to-t from-black via-gray-900 to-gray-900 border-t border-gray-800 z-50 transition-all duration-300 ${
        isExpanded ? 'h-96' : 'h-24'
      }`}
    >
      {/* Progress Bar */}
      <div
        ref={progressRef}
        className="h-1 bg-gray-700 cursor-pointer group"
        onClick={handleProgressClick}
      >
        <motion.div
          className="h-full bg-gradient-to-r from-purple-500 to-pink-500 relative"
          style={{ width: `${progress}%` }}
          whileHover={{ scaleY: 2 }}
        >
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
        </motion.div>
      </div>

      <div className="h-full flex flex-col">
        {/* Main Player Controls */}
        <div className="flex items-center justify-between px-4 py-3">
          {/* Track Info */}
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <motion.div
              className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {audio.cover_art_url ? (
                <img
                  src={audio.cover_art_url}
                  alt={audio.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                  <ListMusic className="w-6 h-6 text-white" />
                </div>
              )}
              {isPlaying && (
                <motion.div
                  className="absolute inset-0 bg-black/40 flex items-center justify-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="flex gap-0.5">
                    {[1, 2, 3].map((i) => (
                      <motion.div
                        key={i}
                        className="w-1 bg-white rounded-full"
                        animate={{
                          height: [8, 16, 8],
                        }}
                        transition={{
                          duration: 0.5,
                          repeat: Infinity,
                          delay: i * 0.1,
                        }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>

            <div className="min-w-0 flex-1">
              <h4 className="text-white font-medium truncate">{audio.title}</h4>
              <p className="text-gray-400 text-sm truncate">{audio.artist_name}</p>
            </div>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onFavoriteToggle}
              className="p-2"
            >
              <Heart
                className={`w-5 h-5 ${
                  isFavorite ? 'fill-pink-500 text-pink-500' : 'text-gray-400'
                }`}
              />
            </motion.button>
          </div>

          {/* Center Controls */}
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onShuffleToggle}
              className={`p-2 ${isShuffle ? 'text-purple-500' : 'text-gray-400'}`}
            >
              <Shuffle className="w-5 h-5" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onPrevious}
              className="p-2 text-gray-400 hover:text-white"
            >
              <SkipBack className="w-6 h-6" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onPlayPause}
              className="w-14 h-14 rounded-full bg-white flex items-center justify-center"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 text-black" />
              ) : (
                <Play className="w-6 h-6 text-black ml-1" />
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onNext}
              className="p-2 text-gray-400 hover:text-white"
            >
              <SkipForward className="w-6 h-6" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onRepeatToggle}
              className={`p-2 ${isRepeat ? 'text-purple-500' : 'text-gray-400'}`}
            >
              <Repeat className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-4 flex-1 justify-end">
            <span className="text-gray-400 text-sm">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>

            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onMuteToggle}
                className="p-2 text-gray-400 hover:text-white"
              >
                {isMuted ? (
                  <VolumeX className="w-5 h-5" />
                ) : (
                  <Volume2 className="w-5 h-5" />
                )}
              </motion.button>

              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={isMuted ? 0 : volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                className="w-24 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                aria-label="Volume control"
                title="Volume control"
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onExpand}
              className="p-2 text-gray-400 hover:text-white"
            >
              {isExpanded ? (
                <ChevronDown className="w-5 h-5" />
              ) : (
                <ChevronUp className="w-5 h-5" />
              )}
            </motion.button>
          </div>
        </div>

        {/* Expanded View */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex-1 flex flex-col items-center justify-center px-8 pb-8"
            >
              <motion.div
                className="w-64 h-64 rounded-2xl overflow-hidden shadow-2xl mb-8"
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200 }}
              >
                {audio.cover_art_url ? (
                  <img
                    src={audio.cover_art_url}
                    alt={audio.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                    <ListMusic className="w-24 h-24 text-white" />
                  </div>
                )}
              </motion.div>

              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-white mb-2">{audio.title}</h2>
                <p className="text-gray-400 text-lg">{audio.artist_name}</p>
              </div>

              {/* Lyrics or additional info could go here */}
              <div className="w-full max-w-md">
                <div className="flex justify-between text-sm text-gray-400 mb-2">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
                <div
                  className="h-2 bg-gray-700 rounded-full cursor-pointer"
                  onClick={handleProgressClick}
                >
                  <motion.div
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default AudioPlayer;
