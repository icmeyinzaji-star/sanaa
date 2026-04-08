import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { apiService } from '../services/api';
import AudioPlayer from '../components/player/AudioPlayer';
import { Play, Volume2, VolumeX, ChevronRight, ChevronLeft, SkipForward, SkipBack, ListMusic, Shuffle, Repeat } from 'lucide-react';

interface AudioItem {
  id: string;
  title: string;
  artist_name: string;
  cover_art_url?: string;
  audio_url: string;
  duration_seconds?: number;
  genre?: string;
  is_premium?: boolean;
}

type RepeatMode = 'none' | 'all' | 'one';

export default function Listen() {
  const [audioList, setAudioList] = useState<AudioItem[]>([]);
  const [filteredAudioList, setFilteredAudioList] = useState<AudioItem[]>([]);
  const [selectedAudio, setSelectedAudio] = useState<AudioItem | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('none');
  const [isShuffle, setIsShuffle] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [continueListening, setContinueListening] = useState<AudioItem[]>([]);
  const [queue, setQueue] = useState<AudioItem[]>([]);
  const [showQueue, setShowQueue] = useState(false);
  const [crossfadeProgress, setCrossfadeProgress] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const audioElement = useRef<HTMLAudioElement | null>(null);
  const crossfadeTimeout = useRef<NodeJS.Timeout | null>(null);
  const nextAudioElement = useRef<HTMLAudioElement | null>(null);

  const formatTime = useCallback((seconds: number): string => {
    if (!seconds || isNaN(seconds) || seconds < 0 || seconds === Infinity) return '--:--';
    
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const formatDuration = (seconds: number): string => {
    if (!seconds || isNaN(seconds) || seconds <= 0 || seconds === Infinity) return '--:--';
    return formatTime(seconds);
  };

  useEffect(() => {
    const loadAudioList = async () => {
      try {
        const response = await apiService.audio.getAll({ limit: 20, is_published: true });
        const tracks = response.data?.data || [];
        setAudioList(tracks);
        setQueue(tracks);
      } catch (error) {
        console.error('Erreur chargement audio list:', error);
      }
    };

    const loadContinueListening = async () => {
      try {
        const response = await apiService.streaming.getContinueListening({ limit: 10 });
        setContinueListening(response.data?.data || []);
      } catch (error) {
        console.error('Erreur chargement continue listening:', error);
      }
    };

    loadAudioList();
    loadContinueListening();
  }, []);

  // Filter audio list based on search query
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredAudioList(audioList);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = audioList.filter(
        (audio) =>
          audio.title.toLowerCase().includes(query) ||
          audio.artist_name?.toLowerCase().includes(query) ||
          audio.genre?.toLowerCase().includes(query)
      );
      setFilteredAudioList(filtered);
    }
  }, [searchQuery, audioList]);

  // Search handler
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setIsSearching(e.target.value.length > 0);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setIsSearching(false);
  };

  const playNextTrack = useCallback(async () => {
    if (!selectedAudio || queue.length === 0) return;

    let nextIndex: number;
    const currentIndex = queue.findIndex((item) => item.id === selectedAudio.id);

    if (isShuffle) {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else if (currentIndex === -1 || currentIndex >= queue.length - 1) {
      if (repeatMode === 'all') {
        nextIndex = 0;
      } else {
        setIsPlaying(false);
        return;
      }
    } else {
      nextIndex = currentIndex + 1;
    }

    const nextTrack = queue[nextIndex];
    if (nextTrack) {
      await selectTrack(nextTrack);
    }
  }, [selectedAudio, queue, isShuffle, repeatMode]);

  const handleEnded = useCallback(() => {
    if (repeatMode === 'one') {
      if (audioElement.current) {
        audioElement.current.currentTime = 0;
        audioElement.current.play();
      }
      return;
    }
    
    playNextTrack();
  }, [repeatMode, playNextTrack]);

  useEffect(() => {
    if (!audioElement.current) {
      audioElement.current = new Audio();
    }

    const element = audioElement.current;

    const handleTimeUpdate = () => {
      const current = element.currentTime;
      const total = element.duration;
      
      setCurrentTime(current);
      
      // Sync duration if it changed to a valid value
      if (total && total > 0 && total !== Infinity && total !== duration) {
        setDuration(total);
      }
      
      // Only update progress every 10 seconds to avoid rate limiting
      if (selectedAudio && Math.floor(current) % 10 === 0) {
        apiService.audio.updateProgress(selectedAudio.id, {
          listened_duration_seconds: Math.floor(current),
          total_duration_seconds: Math.floor(total || selectedAudio.duration_seconds || 0),
        }).catch(() => {});
      }

      if (isTransitioning) {
        const remaining = total - current;
        if (remaining <= 3 && remaining > 0) {
          setCrossfadeProgress(Math.min(100, (3 - remaining) / 3 * 100));
        }
      }
    };

    const handleLoadedMetadata = () => {
      const actualDuration = element.duration;
      // Only update if we have a valid duration
      if (actualDuration && actualDuration > 0 && actualDuration !== Infinity) {
        setDuration(actualDuration);
      } else if (selectedAudio?.duration_seconds && selectedAudio.duration_seconds > 0) {
        setDuration(selectedAudio.duration_seconds);
      }
    };

    const handleError = (e: Event) => {
      console.error('Audio error:', e);
      setIsPlaying(false);
    };

    element.addEventListener('timeupdate', handleTimeUpdate);
    element.addEventListener('loadedmetadata', handleLoadedMetadata);
    element.addEventListener('ended', handleEnded);
    element.addEventListener('error', handleError);

    return () => {
      element.removeEventListener('timeupdate', handleTimeUpdate);
      element.removeEventListener('loadedmetadata', handleLoadedMetadata);
      element.removeEventListener('ended', handleEnded);
      element.removeEventListener('error', handleError);
      element.pause();
    };
  }, [selectedAudio, isTransitioning, handleEnded]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      
      // Use the audio element directly for play/pause to avoid dependency issues
      if (e.key === ' ' && audioElement.current) {
        e.preventDefault();
        if (!selectedAudio) return;
        
        if (audioElement.current.paused) {
          audioElement.current.play().then(() => setIsPlaying(true)).catch(console.error);
        } else {
          audioElement.current.pause();
          setIsPlaying(false);
        }
        return;
      }
      
      // Arrow keys for seeking and volume
      if (e.key === 'ArrowRight' && audioElement.current) {
        audioElement.current.currentTime = Math.min(audioElement.current.currentTime + 10, audioElement.current.duration || 0);
        return;
      }
      if (e.key === 'ArrowLeft' && audioElement.current) {
        audioElement.current.currentTime = Math.max(audioElement.current.currentTime - 10, 0);
        return;
      }
      if (e.key === 'ArrowUp') {
        setVolume((v) => Math.min(v + 0.1, 1));
        if (audioElement.current) audioElement.current.volume = Math.min(volume + 0.1, 1);
        return;
      }
      if (e.key === 'ArrowDown') {
        setVolume((v) => Math.max(v - 0.1, 0));
        if (audioElement.current) audioElement.current.volume = Math.max(volume - 0.1, 0);
        return;
      }
      
      // Toggle mute
      if (e.key === 'm' && audioElement.current) {
        setIsMuted((prev) => {
          const newMuted = !prev;
          audioElement.current!.volume = newMuted ? 0 : volume;
          return newMuted;
        });
        return;
      }
      
      // Toggle shuffle
      if (e.key === 's') {
        setIsShuffle((prev) => !prev);
        return;
      }
      
      // Cycle repeat mode
      if (e.key === 'r') {
        setRepeatMode((prev) => {
          if (prev === 'none') return 'all';
          if (prev === 'all') return 'one';
          return 'none';
        });
        return;
      }
      
      // Next track
      if (e.key === 'n') {
        playNextTrack();
        return;
      }
      
      // Previous track
      if (e.key === 'p') {
        if (audioElement.current && currentTime > 3) {
          audioElement.current.currentTime = 0;
          setCurrentTime(0);
        } else if (selectedAudio && queue.length > 0) {
          const currentIndex = queue.findIndex((item) => item.id === selectedAudio.id);
          const prevIndex = currentIndex <= 0 ? queue.length - 1 : currentIndex - 1;
          const prevTrack = queue[prevIndex];
          if (prevTrack) selectTrack(prevTrack);
        }
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedAudio, volume, queue, currentTime, playNextTrack]);

  const selectTrack = async (track: AudioItem, autoPlay = true) => {
    if (crossfadeTimeout.current) {
      clearTimeout(crossfadeTimeout.current);
    }
    setCrossfadeProgress(0);
    setIsTransitioning(false);
    setSelectedAudio(track);

    try {
      if (audioElement.current) {
        audioElement.current.pause();
      }

      const streamResp = await apiService.audio.stream(track.id);
      const streamUrl = streamResp.data?.data?.audio_url;
      
      if (!streamUrl) {
        console.warn('Aucun URL de stream audio retournée');
        return;
      }

      if (audioElement.current) {
        audioElement.current.src = streamUrl;
        audioElement.current.volume = isMuted ? 0 : volume;
        
        // Wait for canplay event before playing
        if (autoPlay) {
            try {
            await new Promise<void>((resolve, reject) => {
              if (!audioElement.current) {
                reject(new Error('No audio element'));
                return;
              }
              
              const onCanPlay = () => {
                audioElement.current?.removeEventListener('canplay', onCanPlay);
                audioElement.current?.removeEventListener('error', onError);
                // Get actual duration from audio element
                const actualDuration = audioElement.current!.duration;
                if (actualDuration && actualDuration > 0 && actualDuration !== Infinity) {
                  setDuration(actualDuration);
                }
                resolve();
              };
              
              const onError = (e: Event) => {
                audioElement.current?.removeEventListener('canplay', onCanPlay);
                audioElement.current?.removeEventListener('error', onError);
                reject(new Error('Audio load error'));
              };
              
              audioElement.current!.addEventListener('canplay', onCanPlay);
              audioElement.current!.addEventListener('error', onError);
              audioElement.current!.load();
            });
            
            await audioElement.current.play();
            setIsPlaying(true);
            setCurrentTime(0);
          } catch (playError) {
            console.error('Auto-play failed:', playError);
            setIsPlaying(false);
          }
        }
      }

      // Track play event (non-blocking)
      apiService.audio.trackPlay(track.id, {
        duration_listened_seconds: 0,
        total_duration_seconds: track.duration_seconds || 0,
        device_type: 'web',
      }).catch(() => {});
    } catch (error) {
      console.error('Erreur playback audio:', error);
      setIsPlaying(false);
    }
  };

  const handlePlayPause = useCallback(async () => {
    if (!audioElement.current || !selectedAudio || !audioElement.current.src) {
      if (selectedAudio && !audioElement.current?.src) {
        await selectTrack(selectedAudio, true);
      }
      return;
    }

    try {
      if (isPlaying) {
        audioElement.current.pause();
        setIsPlaying(false);
      } else {
        await audioElement.current.play();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Error in play/pause:', error);
      // If play fails, try reloading the track
      if (!isPlaying && selectedAudio) {
        await selectTrack(selectedAudio, true);
      }
    }
  }, [isPlaying, selectedAudio, selectTrack]);

  const handleSeek = (time: number) => {
    if (!audioElement.current) return;
    audioElement.current.currentTime = time;
    setCurrentTime(time);
  };

  const handleVolume = (value: number) => {
    setVolume(value);
    if (audioElement.current) {
      audioElement.current.volume = value;
    }
  };

  const handleMute = () => {
    setIsMuted(!isMuted);
    if (audioElement.current) {
      audioElement.current.volume = isMuted ? volume : 0;
    }
  };

  const handleNext = () => {
    playNextTrack();
  };

  const handlePrevious = () => {
    if (!selectedAudio || queue.length === 0) return;

    if (currentTime > 3) {
      if (audioElement.current) {
        audioElement.current.currentTime = 0;
        setCurrentTime(0);
      }
      return;
    }

    const currentIndex = queue.findIndex((item) => item.id === selectedAudio.id);
    const prevIndex = currentIndex <= 0 ? queue.length - 1 : currentIndex - 1;
    const prevTrack = queue[prevIndex];
    if (prevTrack) {
      selectTrack(prevTrack);
    }
  };

  const handleRepeatToggle = () => {
    setRepeatMode((prev) => {
      if (prev === 'none') return 'all';
      if (prev === 'all') return 'one';
      return 'none';
    });
  };

  const toggleQueue = () => {
    setShowQueue((prev) => !prev);
  };

  const removeFromQueue = (index: number) => {
    const newQueue = [...queue];
    newQueue.splice(index, 1);
    setQueue(newQueue);
  };

  const clearQueue = () => {
    setQueue(selectedAudio ? [selectedAudio] : []);
  };

  const playFromQueue = (track: AudioItem) => {
    selectTrack(track);
  };

  const getRepeatIcon = () => {
    if (repeatMode === 'one') return '🔂';
    if (repeatMode === 'all') return '🔁';
    return '➡️';
  };

  const memoizedPlayerProps = useMemo(() => ({
    audio: selectedAudio || {
      id: '',
      title: 'No track selected',
      artist_name: '',
      cover_art_url: '',
      audio_url: '',
      duration_seconds: 0,
    },
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isRepeat: repeatMode !== 'none',
    isShuffle,
    isFavorite,
    onPlayPause: handlePlayPause,
    onSeek: handleSeek,
    onVolumeChange: handleVolume,
    onMuteToggle: handleMute,
    onRepeatToggle: handleRepeatToggle,
    onShuffleToggle: () => setIsShuffle((prev) => !prev),
    onFavoriteToggle: () => setIsFavorite((prev) => !prev),
    onNext: handleNext,
    onPrevious: handlePrevious,
    onExpand: () => setIsExpanded((prev) => !prev),
    isExpanded,
  }), [selectedAudio, isPlaying, currentTime, duration, volume, isMuted, repeatMode, isShuffle, isFavorite, isExpanded]);

  return (
    <div className="min-h-screen bg-gray-950 text-white pb-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold mb-2">Sanaa Audio</h1>
        <p className="mb-6 text-gray-400 text-sm">Écoutez votre musique préférée • Appuyez sur Espace pour lecture/pause</p>

        {selectedAudio && (
          <div className="mb-8 bg-gradient-to-r from-purple-900/40 to-gray-900 rounded-xl p-4 border border-purple-500/30">
            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-800 flex-shrink-0">
                {selectedAudio.cover_art_url ? (
                  <img src={selectedAudio.cover_art_url} alt={selectedAudio.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl">🎵</div>
                )}
                {isPlaying && (
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <div className="flex gap-0.5">
                      <span className="w-0.5 h-4 bg-purple-400 animate-pulse"></span>
                      <span className="w-0.5 h-4 bg-purple-400 animate-pulse delay-75"></span>
                      <span className="w-0.5 h-4 bg-purple-400 animate-pulse delay-150"></span>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-xl font-bold truncate">{selectedAudio.title}</h3>
                <p className="text-gray-400 truncate">{selectedAudio.artist_name}</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-sm text-purple-300">{formatTime(currentTime)} / {formatTime(duration)}</span>
                  <button onClick={handlePrevious} className="p-1 hover:text-purple-400 transition">
                    <SkipBack size={18} />
                  </button>
                  <button onClick={handlePlayPause} className="p-2 bg-purple-600 rounded-full hover:bg-purple-500 transition">
                    {isPlaying ? '⏸️' : '▶️'}
                  </button>
                  <button onClick={handleNext} className="p-1 hover:text-purple-400 transition">
                    <SkipForward size={18} />
                  </button>
                  <button 
                    onClick={() => setIsShuffle((prev) => !prev)} 
                    className={`p-1 transition ${isShuffle ? 'text-purple-400' : 'text-gray-500'}`}
                  >
                    <Shuffle size={16} />
                  </button>
                  <button 
                    onClick={handleRepeatToggle} 
                    className={`p-1 transition ${repeatMode !== 'none' ? 'text-purple-400' : 'text-gray-500'}`}
                  >
                    {repeatMode === 'one' ? '🔂' : repeatMode === 'all' ? '🔁' : '➡️'}
                  </button>
                </div>
              </div>
              <button 
                onClick={toggleQueue} 
                className={`p-2 rounded-lg transition ${showQueue ? 'bg-purple-600' : 'bg-gray-800 hover:bg-gray-700'}`}
              >
                <ListMusic size={20} />
              </button>
            </div>
            
            <div className="mt-3 h-1 bg-gray-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-purple-500 to-purple-400 transition-all duration-300"
                style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
              />
            </div>
          </div>
        )}

        <section className="mb-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <h2 className="text-2xl font-semibold">Tous les tracks</h2>
            
            {/* Premium Search Bar */}
            <div className="relative w-full md:w-96">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Rechercher par titre, artiste ou genre..."
                value={searchQuery}
                onChange={handleSearch}
                className="w-full pl-10 pr-10 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={clearSearch}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white transition"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
              {isSearching && (
                <div className="absolute inset-y-0 right-10 flex items-center pr-2">
                  <span className="text-xs text-purple-400">{filteredAudioList.length} résultat(s)</span>
                </div>
              )}
            </div>
            
            <button
              className="text-sm text-purple-300 hover:text-purple-100"
              onClick={() => {
                setSelectedAudio(null);
                setIsPlaying(false);
              }}
            >
              <ChevronLeft className="inline-block mr-1" /> Arrêter
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(isSearching ? filteredAudioList : audioList).map((audio) => {
              const isCurrentTrack = selectedAudio?.id === audio.id;
              
              return (
                <button
                  key={audio.id}
                  className={`group bg-gray-900 p-4 rounded-xl border transition-all ${
                    isCurrentTrack 
                      ? 'border-purple-500 bg-purple-900/20' 
                      : 'border-gray-800 hover:border-purple-500/60'
                  }`}
                  onClick={() => selectTrack(audio)}
                >
                  <div className="relative h-40 w-full mb-3 rounded-lg overflow-hidden bg-gray-700">
                    {audio.cover_art_url ? (
                      <img src={audio.cover_art_url} alt={audio.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">🎵</div>
                    )}
                    {isCurrentTrack && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <div className="flex gap-1">
                          <span className="w-1 h-6 bg-purple-400 animate-pulse"></span>
                          <span className="w-1 h-6 bg-purple-400 animate-pulse delay-75"></span>
                          <span className="w-1 h-6 bg-purple-400 animate-pulse delay-150"></span>
                        </div>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <div className="absolute bottom-2 left-2 text-white text-xs bg-black/50 rounded-full px-2 py-1">
                      {audio.genre || 'Unknown'}
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-left mb-1 truncate">{audio.title}</h3>
                  <p className="text-gray-400 text-sm text-left truncate">{audio.artist_name || 'Unknown Artist'}</p>
                    <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm text-gray-300">
                      {isCurrentTrack && currentTime > 0 
                        ? `${formatTime(currentTime)} / ${duration > 0 ? formatTime(duration) : '--:--'}`
                        : formatDuration(audio.duration_seconds || 0)
                      }
                    </span>
                    <span className="text-purple-300">{audio.is_premium ? 'Premium' : 'Free'}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold">Continuer l'écoute</h2>
            <button
              className="text-sm text-purple-300 hover:text-purple-100"
              onClick={() => setContinueListening([])}
            >
              <ChevronRight className="inline-block mr-1" /> Effacer
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {continueListening.map((item) => (
              <button
                key={item.id}
                className="bg-gray-900 p-4 rounded-xl border border-gray-800 hover:border-purple-500/60 transition-all"
                onClick={() => selectTrack(item)}
              >
                <div className="font-medium">{item.title}</div>
                <div className="text-sm text-gray-400 truncate">{item.artist_name}</div>
              </button>
            ))}
            {continueListening.length === 0 && (
              <div className="col-span-1 text-gray-400">Aucun audio en cours. Commencez à écouter!</div>
            )}
          </div>
        </section>
      </div>

      {showQueue && (
        <div className="fixed right-0 top-0 h-full w-80 bg-gray-900 border-l border-gray-800 z-50 overflow-y-auto">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">File d'attente</h3>
              <button onClick={toggleQueue} className="text-gray-400 hover:text-white">✕</button>
            </div>
            {queue.length > 0 ? (
              <>
                <div className="mb-2 text-sm text-gray-400">{queue.length} tracks</div>
                {queue.map((track, index) => (
                  <div 
                    key={`${track.id}-${index}`}
                    className={`flex items-center gap-3 p-2 rounded-lg hover:bg-gray-800 cursor-pointer ${
                      selectedAudio?.id === track.id ? 'bg-purple-900/30' : ''
                    }`}
                    onClick={() => playFromQueue(track)}
                  >
                    <div className="w-10 h-10 bg-gray-700 rounded flex-shrink-0 overflow-hidden">
                      {track.cover_art_url ? (
                        <img src={track.cover_art_url} alt="" className="w-full h-full object-cover" />
                      ) : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{track.title}</div>
                      <div className="text-xs text-gray-400 truncate">{track.artist_name}</div>
                    </div>
                    {selectedAudio?.id === track.id && isPlaying && (
                      <span className="text-purple-400">▶️</span>
                    )}
                  </div>
                ))}
              </>
            ) : (
              <div className="text-gray-400 text-sm">La file d'attente est vide</div>
            )}
          </div>
        </div>
      )}

      {selectedAudio && (
        <AudioPlayer
          {...memoizedPlayerProps}
        />
      )}

      {!selectedAudio && (
        <div className="fixed bottom-0 left-0 right-0 bg-gray-900/90 border-t border-gray-800 px-6 py-3 text-gray-300 flex items-center justify-between">
          <div className="font-medium">Sélectionnez une piste pour lancer le lecteur audio.</div>
          <div className="text-sm text-gray-500">Espace = Play/Pause • → = +10s • ← = -10s • ↑↓ = Volume</div>
        </div>
      )}
    </div>
  );
}