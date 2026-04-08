import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import { authAPI, audioAPI, likesAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const MusicPlayerContext = createContext();

export const useMusicPlayer = () => {
  const context = useContext(MusicPlayerContext);
  if (!context) {
    throw new Error('useMusicPlayer must be used within a MusicPlayerProvider');
  }
  return context;
};

export const MusicPlayerProvider = ({ children }) => {
  // État de lecture global
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [repeatMode, setRepeatMode] = useState('off'); // 'off', 'one', 'all'
  const [shuffleMode, setShuffleMode] = useState(false);

  // Tab d'origine de la lecture
  const [sourceTab, setSourceTab] = useState(null);
  const [currentRoute, setCurrentRoute] = useState('Home');

  // Modal player
  const [showPlayerModal, setShowPlayerModal] = useState(false);

  // Queue et playlist
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [originalQueue, setOriginalQueue] = useState([]); // Pour shuffle
  
  // Prevent rapid track changes
  const [isTrackChanging, setIsTrackChanging] = useState(false);

  // App initialization state
  const [isInitialized, setIsInitialized] = useState(false);

  // Historique et favoris
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [favorites, setFavorites] = useState([]);

  // Référence au player audio
  const soundRef = useRef(null);
  const positionUpdateInterval = useRef(null);
  const isPlayingRef = useRef(false);

  // Sync isPlayingRef with state
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Initialisation audio
  useEffect(() => {
    const initializeApp = async () => {
      await setupAudio();
      await loadUserData();
      setIsInitialized(true);
      console.log('App initialized, playback enabled');
    };
    
    initializeApp();

    return () => {
      cleanup();
    };
  }, []);

  const setupAudio = async () => {
    try {
      await Audio.setAudioModeAsync({
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
        allowsRecordingIOS: false,
        // Additional settings for continuous playback
        interruptionHandling: true,
      });
    } catch (error) {
      console.error('Error setting up audio:', error);
    }
  };

  const loadUserData = async () => {
    try {
      const [recentData, favoritesData] = await AsyncStorage.multiGet([
        'recentlyPlayed',
        'favorites'
      ]);

      if (recentData[1]) {
        setRecentlyPlayed(JSON.parse(recentData[1]));
      }
      if (favoritesData[1]) {
        setFavorites(JSON.parse(favoritesData[1]));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  // Load favorites from backend API when logged in
  const loadFavoritesFromAPI = async () => {
    try {
      const token = await AsyncStorage.getItem('accessToken');
      if (!token) return;
      
      const response = await likesAPI.getUserLikes({ contentType: 'audio' });
      if (response.success && response.data) {
        const tracks = response.data
          .filter(item => item.content && item.content.type === 'audio')
          .map(item => item.content);
        
        // Update state with API data
        setFavorites(tracks);
        
        // Also save to local storage
        await AsyncStorage.setItem('favorites', JSON.stringify(tracks));
      }
    } catch (error) {
      // Silently fail - local favorites will be used
    }
  };

  // Check if user is authenticated and load from API
  useEffect(() => {
    loadFavoritesFromAPI();
  }, []);

  const saveUserData = async () => {
    try {
      await AsyncStorage.multiSet([
        ['recentlyPlayed', JSON.stringify(recentlyPlayed)],
        ['favorites', JSON.stringify(favorites)]
      ]);
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  };

  useEffect(() => {
    saveUserData();
  }, [recentlyPlayed, favorites]);

  const playTrack = async (track, trackList = null) => {
    // Guard: prevent concurrent track changes or if app just initialized
    if (isTrackChanging || !isInitialized) {
      console.log('Track change ignored:', isTrackChanging ? 'changing' : 'not initialized');
      return;
    }
    
    setIsTrackChanging(true);

    try {
      // Stop position updates temporarily
      if (positionUpdateInterval.current) {
        clearInterval(positionUpdateInterval.current);
        positionUpdateInterval.current = null;
      }
      
      // Clean up previous sound completely
      if (soundRef.current) {
        try {
          await soundRef.current.stopAsync();
          await soundRef.current.unloadAsync();
        } catch (e) {
          // Ignore unload errors
        }
        soundRef.current = null;
      }

      // Update state to indicate no playback while loading
      setIsPlaying(false);

      // Mettre à jour la queue si une liste est fournie
      if (trackList) {
        setQueue(trackList);
        setOriginalQueue(trackList);
        const index = trackList.findIndex(t => t.id === track.id);
        setCurrentIndex(index);
      }

      setCurrentTrack(track);
      setSourceTab(currentRoute);
      setPosition(0);
      setDuration(track.duration_seconds || 0);

      // Ajouter aux récemment joués
      const updatedRecent = [track, ...recentlyPlayed.filter(t => t.id !== track.id)].slice(0, 50);
      setRecentlyPlayed(updatedRecent);

      // Charger et jouer la piste
      if (track.id) {
        let audioUri = null;
        
        try {
          console.log('Getting stream URL for track:', track.id);
          const streamResponse = await audioAPI.stream(track.id);
          console.log('Stream response:', streamResponse);
          
          if (streamResponse.success && streamResponse.data?.audio_url) {
            audioUri = streamResponse.data.audio_url;
            console.log('Got proxy URL:', audioUri);
          }
        } catch (streamError) {
          console.log('Stream API failed, trying track.file_url:', streamError.message);
          if (track.file_url) {
            audioUri = track.file_url;
          } else if (track.audio_url) {
            audioUri = track.audio_url;
          }
        }
        
        if (!audioUri) {
          audioUri = track.file_url || track.audio_url || track.url;
        }
        
        if (audioUri) {
          try {
            console.log('Creating audio with URI:', audioUri);
            const { sound } = await Audio.Sound.createAsync(
              { uri: audioUri },
              {
                shouldPlay: true,
                volume: isMuted ? 0 : volume,
                progressUpdateIntervalMillis: 500,
              },
              onPlaybackStatusUpdate
            );

            soundRef.current = sound;
            setIsPlaying(true);
            console.log('Audio playing successfully!');

            // Démarrer la mise à jour de position
            startPositionUpdates();
          } catch (audioError) {
            console.error('Error creating audio:', audioError);
            setIsPlaying(false);
          }
        } else {
          console.error('No audio URI available for this track');
          setIsPlaying(false);
        }
      }
    } catch (error) {
      console.error('Error playing track:', error);
      setIsPlaying(false);
    } finally {
      setIsTrackChanging(false);
    }
  };

  const pauseTrack = async () => {
    if (!soundRef.current || isTrackChanging) return;
    
    try {
      await soundRef.current.pauseAsync();
      setIsPlaying(false);
    } catch (error) {
      console.error('Error pausing track:', error);
    }
  };

  const resumeTrack = async () => {
    if (!soundRef.current || isTrackChanging) return;
    
    try {
      await soundRef.current.playAsync();
      setIsPlaying(true);
    } catch (error) {
      console.error('Error resuming track:', error);
    }
  };

  const stopTrack = async () => {
    if (!soundRef.current || isTrackChanging) return;
    
    try {
      await soundRef.current.stopAsync();
      setIsPlaying(false);
      setPosition(0);
    } catch (error) {
      console.error('Error stopping track:', error);
    }
  };

  const seekTo = async (newPosition) => {
    if (!soundRef.current) return;
    
    try {
      await soundRef.current.setPositionAsync(newPosition * 1000);
      setPosition(newPosition);
    } catch (error) {
      console.error('Error seeking:', error);
    }
  };

  const setVolumeLevel = async (newVolume) => {
    setVolume(newVolume);
    if (soundRef.current) {
      await soundRef.current.setVolumeAsync(isMuted ? 0 : newVolume);
    }
  };

  const toggleMute = async () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    if (soundRef.current) {
      await soundRef.current.setVolumeAsync(newMutedState ? 0 : volume);
    }
  };

  const toggleRepeat = () => {
    const modes = ['off', 'all', 'one'];
    const currentIdx = modes.indexOf(repeatMode);
    const nextMode = modes[(currentIdx + 1) % modes.length];
    setRepeatMode(nextMode);
    console.log('Toggle repeat:', repeatMode, '->', nextMode);

    if (soundRef.current) {
      soundRef.current.setIsLoopingAsync(nextMode === 'one');
    }
  };

  const toggleShuffle = () => {
    const newShuffleMode = !shuffleMode;
    setShuffleMode(newShuffleMode);
    console.log('Toggle shuffle:', shuffleMode, '->', newShuffleMode);

    if (newShuffleMode) {
      // Créer une version mélangée de la queue
      const shuffled = [...queue].sort(() => Math.random() - 0.5);
      setQueue(shuffled);
    } else {
      // Restaurer l'ordre original
      setQueue(originalQueue);
      // Remettre l'index actuel
      if (currentTrack) {
        const index = originalQueue.findIndex(t => t.id === currentTrack.id);
        setCurrentIndex(index);
      }
    }
  };

  const nextTrack = async () => {
    if (queue.length === 0 || isTrackChanging) return;
    
    setIsTrackChanging(true);
    
    let nextIndex;
    if (repeatMode === 'one') {
      nextIndex = currentIndex;
    } else if (currentIndex < queue.length - 1) {
      nextIndex = currentIndex + 1;
    } else if (repeatMode === 'all') {
      nextIndex = 0;
    } else {
      setIsTrackChanging(false);
      setIsPlaying(false);
      return;
    }

    const nextTrackItem = queue[nextIndex];
    if (nextTrackItem) {
      setCurrentIndex(nextIndex);
      await playTrack(nextTrackItem);
    }
    
    setIsTrackChanging(false);
  };

  const previousTrack = async () => {
    if (queue.length === 0 || isTrackChanging) return;
    
    setIsTrackChanging(true);

    let prevIndex;
    if (position > 3) {
      prevIndex = currentIndex;
      await seekTo(0);
      setIsTrackChanging(false);
      return;
    } else if (currentIndex > 0) {
      prevIndex = currentIndex - 1;
    } else {
      prevIndex = queue.length - 1;
    }

    const prevTrack = queue[prevIndex];
    if (prevTrack) {
      setCurrentIndex(prevIndex);
      await playTrack(prevTrack);
    }
    
    setIsTrackChanging(false);
  };

  const addToQueue = (track) => {
    setQueue(prev => [...prev, track]);
    if (originalQueue.length === 0) {
      setOriginalQueue([track]);
    } else {
      setOriginalQueue(prev => [...prev, track]);
    }
  };

  const playNext = (track) => {
    const nextIndex = currentIndex + 1;
    const newQueue = [...queue];
    newQueue.splice(nextIndex, 0, track);
    setQueue(newQueue);
    setOriginalQueue(newQueue);
  };

  const removeFromQueue = (trackId) => {
    setQueue(prev => prev.filter(track => track.id !== trackId));
    setOriginalQueue(prev => prev.filter(track => track.id !== trackId));

    // Ajuster l'index si nécessaire
    if (currentIndex >= queue.length - 1) {
      setCurrentIndex(Math.max(0, queue.length - 2));
    }
  };

  // Favorites are loaded via loadUserData from AsyncStorage
  // API sync for likes - sync with backend when available
  const syncFavoriteToBackend = async (track, isLiked) => {
    try {
      const token = await AsyncStorage.getItem('accessToken');
      
      if (!token) {
        console.log('Cannot sync favorite - user not logged in');
        return;
      }
      
      // Use fetch for better error handling
      const baseUrl = 'http://192.168.1.173:3000/api/v1';
      const endpoint = isLiked ? '/likes' : `/likes/${track.id}`;
      const method = isLiked ? 'POST' : 'DELETE';
      
      console.log(`Making ${method} request to ${baseUrl}${endpoint}`);
      
      const response = await fetch(`${baseUrl}${endpoint}`, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: isLiked ? JSON.stringify({ contentId: track.id, contentType: 'audio' }) : undefined,
      });
      
      console.log('Response status:', response.status);
      const data = await response.json();
      console.log('Response data:', data);
      
    } catch (error) {
      console.log('Backend sync error:', error.message);
      console.log('Error type:', error.name);
      console.log('Is network error:', error.message.includes('Network'));
    }
  };
  
  const toggleFavorite = (track) => {
    const isLiked = favorites.some(t => t.id === track.id);
    
    // Optimistic update first
    setFavorites(prev => {
      if (isLiked) {
        return prev.filter(t => t.id !== track.id);
      } else {
        return [...prev, track];
      }
    });
    
    // Then sync to backend
    syncFavoriteToBackend(track, !isLiked);
  };

  const isFavorite = (trackId) => {
    return favorites.some(track => track.id === trackId);
  };

  // Favorites are now loaded via loadUserData from AsyncStorage
  // This ensures favorites persist across app restarts
  
  useEffect(() => {
    // Initial load happens in loadUserData which is called in setupAudio
  }, []);

  const openPlayerModal = () => {
    setShowPlayerModal(true);
  };

  const closePlayerModal = () => {
    setShowPlayerModal(false);
  };

  const onPlaybackStatusUpdate = (status) => {
    if (status.isLoaded) {
      // Only update if values have changed significantly
      const newPosition = status.positionMillis / 1000;
      const newDuration = status.durationMillis / 1000;
      
      if (Math.abs(newPosition - position) > 0.5) {
        setPosition(newPosition);
      }
      if (Math.abs(newDuration - duration) > 0.5) {
        setDuration(newDuration);
      }
      setIsPlaying(status.isPlaying);

      // Handle playback completion - only trigger once
      if ((status.didJustFinish || status.positionMillis >= status.durationMillis - 100) && !isTrackChanging) {
        console.log('Playback finished, checking next track...');
        if (repeatMode === 'one') {
          seekTo(0);
        } else if (repeatMode !== 'off') {
          // Use setTimeout to avoid immediate re-trigger
          setTimeout(() => {
            nextTrack();
          }, 100);
        } else {
          setIsPlaying(false);
        }
      }
    }
  };

  const startPositionUpdates = () => {
    // Don't create duplicate intervals and only start if we have a sound object
    if (positionUpdateInterval.current || !soundRef.current) {
      if (positionUpdateInterval.current) {
        clearInterval(positionUpdateInterval.current);
        positionUpdateInterval.current = null;
      }
      return;
    }
    
    positionUpdateInterval.current = setInterval(async () => {
      if (soundRef.current && isPlaying) {
        try {
          const status = await soundRef.current.getStatusAsync();
          if (status.isLoaded && !status.isUnloaded) {
            setPosition(status.positionMillis / 1000);
            setIsPlaying(status.isPlaying);
          }
        } catch (error) {
          // Ignore errors when player is not available
        }
      }
    }, 1000);
  };

  const cleanup = async () => {
    if (positionUpdateInterval.current) {
      clearInterval(positionUpdateInterval.current);
    }
    if (soundRef.current) {
      await soundRef.current.unloadAsync();
    }
  };

  const value = {
    // État de lecture
    currentTrack,
    isPlaying,
    position,
    duration,
    volume,
    isMuted,
    repeatMode,
    shuffleMode,

    // App initialization state
    isInitialized,

    // Tab d'origine
    sourceTab,
    currentRoute,
    setCurrentRoute,

    // Modal player
    showPlayerModal,

    // Queue
    queue,
    currentIndex,

    // Données utilisateur
    recentlyPlayed,
    favorites,

    // Actions
    playTrack,
    pauseTrack,
    resumeTrack,
    stopTrack,
    seekTo,
    setVolumeLevel,
    toggleMute,
    toggleRepeat,
    toggleShuffle,
    nextTrack,
    previousTrack,
    addToQueue,
    playNext,
    removeFromQueue,
    toggleFavorite,
    isFavorite,
    openPlayerModal,
    closePlayerModal,
  };

  return (
    <MusicPlayerContext.Provider value={value}>
      {children}
    </MusicPlayerContext.Provider>
  );
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      const [accessToken, refreshToken, userData] = await AsyncStorage.multiGet([
        'accessToken',
        'refreshToken',
        'user',
      ]);

      if (accessToken[1] && userData[1]) {
        setUser(JSON.parse(userData[1]));
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setIsLoading(true);
      const response = await authAPI.login({ email, password });

      const { user: userData, accessToken, refreshToken } = response.data;

      await AsyncStorage.multiSet([
        ['accessToken', accessToken],
        ['refreshToken', refreshToken],
        ['user', JSON.stringify(userData)],
      ]);

      setUser(userData);
      setIsAuthenticated(true);

      return { success: true };
    } catch (error) {
      const errorData = error.response?.data;
      return {
        success: false,
        error: errorData?.error || error.message || 'Login failed',
        errorCode: errorData?.errorCode,
      };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setIsLoading(true);
      const response = await authAPI.register(userData);

      if (!response.data.success) {
        throw new Error(response.data.message || 'Registration failed');
      }

      // If registration successful but no session (email confirmation required)
      if (!response.data.data || !response.data.data.accessToken) {
        return {
          success: true,
          requiresEmailConfirmation: true,
          message: response.data.message || 'User registered successfully. Please check your email to confirm your account.',
        };
      }

      const { user: userInfo, accessToken, refreshToken } = response.data.data;

      await AsyncStorage.multiSet([
        ['accessToken', accessToken],
        ['refreshToken', refreshToken],
        ['user', JSON.stringify(userInfo)],
      ]);

      setUser(userInfo);
      setIsAuthenticated(true);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Registration failed',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      await authAPI.logout();
    } catch (error) {
      // Silent fail
    } finally {
      await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'user']);
      setUser(null);
      setIsAuthenticated(false);
      setIsLoading(false);
    }
  };

  const updateProfile = async (userData) => {
    try {
      setIsLoading(true);
      const response = await authAPI.updateProfile(userData);
      const updatedUser = response.data.data;

      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Update failed',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const value = {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};