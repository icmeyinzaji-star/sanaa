import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { useMusicPlayer } from '../contexts/AuthContext';

export const usePlayer = (options = {}) => {
  const {
    lowDataMode = false,
  } = options;

  const player = useMusicPlayer();
  
  const [playbackState, setPlaybackState] = useState({
    isPlaying: false,
    position: 0,
    duration: 0,
    buffered: 0,
  });

  const animationFrameRef = useRef(null);
  const lastUpdateRef = useRef(0);

  const {
    currentTrack,
    isPlaying,
    position,
    duration,
    volume,
    isMuted,
    repeatMode,
    shuffleMode,
    queue,
    currentIndex,
    pauseTrack,
    resumeTrack,
    nextTrack,
    previousTrack,
    seekTo,
    setVolumeLevel,
    toggleMute,
    toggleRepeat,
    toggleShuffle,
    toggleFavorite,
    isFavorite,
  } = player;

  useEffect(() => {
    setPlaybackState(prev => ({
      ...prev,
      isPlaying,
      position,
      duration,
    }));
  }, [isPlaying, position, duration]);

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const progressPercent = useMemo(() => {
    if (duration <= 0) return 0;
    return (position / duration) * 100;
  }, [position, duration]);

  const formatTime = useCallback((seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const handlePlayPause = useCallback(() => {
    if (isPlaying) {
      pauseTrack();
    } else {
      resumeTrack();
    }
  }, [isPlaying, pauseTrack, resumeTrack]);

  const handleProgressPress = useCallback((event, progressBarWidth) => {
    const { locationX } = event.nativeEvent;
    const newPercent = Math.max(0, Math.min(1, locationX / progressBarWidth));
    seekTo(newPercent * duration);
  }, [seekTo, duration]);

  const handleVolumeSlide = useCallback((event, sliderWidth) => {
    const { locationX } = event.nativeEvent;
    const newVol = Math.max(0, Math.min(1, locationX / sliderWidth));
    setVolumeLevel(newVol);
  }, [setVolumeLevel]);

  const cycleRepeatMode = useCallback(() => {
    toggleRepeat();
  }, [toggleRepeat]);

  const cycleShuffleMode = useCallback(() => {
    toggleShuffle();
  }, [toggleShuffle]);

  const toggleTrackFavorite = useCallback(() => {
    if (currentTrack) {
      toggleFavorite(currentTrack);
    }
  }, [currentTrack, toggleFavorite]);

  const isTrackFavorite = useMemo(() => {
    return currentTrack ? isFavorite(currentTrack.id) : false;
  }, [currentTrack, isFavorite]);

  const hasQueue = useMemo(() => {
    return queue && queue.length > 0;
  }, [queue]);

  const isFirstTrack = useMemo(() => {
    return currentIndex === 0;
  }, [currentIndex]);

  const isLastTrack = useMemo(() => {
    return currentIndex >= queue.length - 1;
  }, [currentIndex, queue]);

  const canSkipNext = useMemo(() => {
    if (repeatMode === 'one') return true;
    return !isLastTrack;
  }, [repeatMode, isLastTrack]);

  const canSkipPrevious = useMemo(() => {
    if (repeatMode === 'one') return true;
    return !isFirstTrack || position > 3;
  }, [repeatMode, isFirstTrack, position]);

  return {
    track: currentTrack,
    isPlaying,
    position,
    duration,
    volume,
    isMuted,
    repeatMode,
    shuffleMode,
    queue,
    currentIndex,
    progressPercent,
    playbackState,
    hasQueue,
    canSkipNext,
    canSkipPrevious,
    isTrackFavorite,
    play: resumeTrack,
    pause: pauseTrack,
    togglePlayPause: handlePlayPause,
    next: nextTrack,
    previous: previousTrack,
    seek: seekTo,
    setVolume: setVolumeLevel,
    toggleMute,
    cycleRepeat: cycleRepeatMode,
    cycleShuffle: cycleShuffleMode,
    toggleFavorite: toggleTrackFavorite,
    formatTime,
    handleProgressPress,
    handleVolumeSlide,
  };
};

export default usePlayer;