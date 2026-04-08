import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lyricsAPI } from '../services/api';

const LYRICS_CACHE_KEY = 'sanaa_lyrics_cache';
const CACHE_EXPIRY = 7 * 24 * 60 * 60 * 1000;

const getCacheKey = (track, artist) => `${track?.toLowerCase()}_${artist?.toLowerCase()}`;

export const useLyrics = (currentTrack, position, options = {}) => {
  const {
    enabled = true,
    lowDataMode = false,
    onLyricsFound,
  } = options;

  const [lyricsData, setLyricsData] = useState(null);
  const [displayLyrics, setDisplayLyrics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cachedKey, setCachedKey] = useState(null);

  const activeIndexRef = useRef(0);
  const scrollViewRef = useRef(null);
  const isScrollingRef = useRef(false);

  const trackInfo = useMemo(() => {
    if (!currentTrack) return null;
    return {
      trackName: currentTrack?.title || currentTrack?.name || '',
      artistName: currentTrack?.artist_name || currentTrack?.artist || currentTrack?.creator || '',
      duration: currentTrack?.duration || currentTrack?.duration_seconds || 0,
    };
  }, [currentTrack]);

  const cacheKey = useMemo(() => {
    if (!trackInfo) return null;
    return getCacheKey(trackInfo.trackName, trackInfo.artistName);
  }, [trackInfo]);

  const loadCachedLyrics = useCallback(async () => {
    if (!cacheKey) return null;
    
    try {
      const cached = await AsyncStorage.getItem(LYRICS_CACHE_KEY);
      if (!cached) return null;

      const { data, timestamp, key } = JSON.parse(cached);
      if (key !== cacheKey) return null;
      if (Date.now() - timestamp > CACHE_EXPIRY) {
        await AsyncStorage.removeItem(LYRICS_CACHE_KEY);
        return null;
      }
      
      return data;
    } catch {
      return null;
    }
  }, [cacheKey]);

  const saveLyricsToCache = useCallback(async (data) => {
    if (!cacheKey || !data) return;
    
    try {
      await AsyncStorage.setItem(LYRICS_CACHE_KEY, JSON.stringify({
        data,
        timestamp: Date.now(),
        key: cacheKey,
      }));
    } catch {
      // Silent fail for cache
    }
  }, [cacheKey]);

  const fetchLyrics = useCallback(async () => {
    if (!enabled || !trackInfo || !trackInfo.trackName || !trackInfo.artistName) {
      setDisplayLyrics([]);
      return;
    }

    // Don't skip - always try to fetch (for now, debugging)
    console.log('[useLyrics] Fetching lyrics for:', trackInfo.trackName, 'by', trackInfo.artistName, 'cachedKey:', cachedKey, 'displayLyrics:', displayLyrics.length);
    setLoading(true);
    setError(null);

    try {
      const cachedData = await loadCachedLyrics();
      
      if (cachedData && cachedData.length > 0) {
        setLyricsData(cachedData);
        setDisplayLyrics(cachedData.map(l => ({ ...l, isActive: false })));
        setCachedKey(cacheKey);
        onLyricsFound?.(cachedData);
        setLoading(false);
        return;
      }

      if (lowDataMode) {
        setLoading(false);
        return;
      }

      const response = await lyricsAPI.getLyrics(
        trackInfo.trackName,
        trackInfo.artistName,
        trackInfo.duration
      );
      console.log('[useLyrics] API response:', response);

      if (response.success && response.data?.lyrics) {
        const lyrics = response.data.lyrics;
        console.log('[useLyrics] Got', lyrics.length, 'lyrics lines');
        setLyricsData(lyrics);
        setDisplayLyrics(lyrics.map(l => ({ ...l, isActive: false })));
        setCachedKey(cacheKey);
        await saveLyricsToCache(lyrics);
        onLyricsFound?.(lyrics);
      } else {
        console.log('[useLyrics] No lyrics found:', response.message);
        setError(response.message || 'Lyrics not found');
        setLyricsData(null);
        setDisplayLyrics([]);
      }
    } catch (err) {
      console.log('[useLyrics] Error fetching lyrics:', err.message);
      setError('Failed to load lyrics');
      setLyricsData(null);
      setDisplayLyrics([]);
    } finally {
      setLoading(false);
    }
  }, [enabled, trackInfo, cacheKey, lowDataMode, loadCachedLyrics, saveLyricsToCache, onLyricsFound]);

  const activeIndex = useMemo(() => {
    if (displayLyrics.length === 0) return -1;
    
    let index = 0;
    for (let i = displayLyrics.length - 1; i >= 0; i--) {
      if (position >= displayLyrics[i].time) {
        index = i;
        break;
      }
    }
    return index;
  }, [displayLyrics, position]);

  const scrollToActive = useCallback((scrollRef) => {
    if (activeIndex <= 0 || isScrollingRef.current || !scrollRef?.current) return;
    
    isScrollingRef.current = true;
    scrollRef.current.scrollTo({ y: activeIndex * 50, animated: true });
    setTimeout(() => {
      isScrollingRef.current = false;
    }, 300);
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex !== activeIndexRef.current && activeIndex >= 0) {
      activeIndexRef.current = activeIndex;
      setDisplayLyrics(prev => prev.map((line, idx) => ({
        ...line,
        isActive: idx === activeIndex,
      })));
    }
  }, [activeIndex]);

  const reset = useCallback(() => {
    setLyricsData(null);
    setDisplayLyrics([]);
    setCachedKey(null);
    setError(null);
  }, []);

  return {
    lyricsData,
    displayLyrics,
    loading,
    error,
    activeIndex,
    scrollViewRef,
    fetchLyrics,
    reset,
    hasLyrics: displayLyrics.length > 0,
  };
};

export default useLyrics;