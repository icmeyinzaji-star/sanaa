import React, { useRef, useCallback, useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  Animated,
  ScrollView,
  Image,
  StyleSheet,
  StatusBar,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../styles/sharedStyles';
import { useMusicPlayer } from '../contexts/AuthContext';
import { useLyrics } from '../hooks/useLyrics';

const { width, height } = Dimensions.get('window');
const SCREEN_WIDTH = width;
const ALBUM_SIZE = SCREEN_WIDTH * 0.58;

// ─── Brand Colors ─────────────────────────────────────────────────────────────
const BRAND_PINK   = '#ed4787';
const BRAND_PURPLE = '#6865f1';
const DARK_BG      = '#07070f';
const LOW_DATA_MODE = false;

export default function AudioPlayer({ onClose }) {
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
    addToQueue,
    playNext,
  } = useMusicPlayer();

  const {
    displayLyrics: lyricsDisplay,
    loading: lyricsLoading,
    error: lyricsError,
    activeIndex: lyricsActiveIndex,
    fetchLyrics,
    hasLyrics,
  } = useLyrics(currentTrack, position, {
    enabled: true,
    lowDataMode: LOW_DATA_MODE,
  });

  // ─── No Track State ──────────────────────────────────────────────────────────
  if (!currentTrack) {
    return (
      <View style={stylesNoAuth.container}>
        <StatusBar barStyle="light-content" />
        <SafeAreaView style={stylesNoAuth.safeArea}>
          <View style={stylesNoAuth.emptyContainer}>
            <View style={stylesNoAuth.emptyIconRing}>
              <Ionicons name="musical-notes-outline" size={48} color={BRAND_PINK} />
            </View>
            <Text style={stylesNoAuth.emptyTitle}>Aucune piste</Text>
            <Text style={stylesNoAuth.emptySubtitle}>Sélectionnez un titre pour commencer</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  // ─── Animated Values ─────────────────────────────────────────────────────────
  const albumArtRotation = useRef(new Animated.Value(0)).current;
  const glowOpacity      = useRef(new Animated.Value(0.3)).current;
  const albumScale       = useRef(new Animated.Value(1)).current;
  const ringRotation     = useRef(new Animated.Value(0)).current;

  const [showQueue,   setShowQueue]   = useState(false);
  const [showLyrics,  setShowLyrics]  = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [volumeValue, setVolumeValue] = useState(volume);

  // ─── Play/Pause Animations ───────────────────────────────────────────────────
  useEffect(() => {
    if (isPlaying) {
      Animated.loop(
        Animated.timing(albumArtRotation, {
          toValue: 1,
          duration: 20000,
          useNativeDriver: false,
        })
      ).start();

      Animated.loop(
        Animated.timing(ringRotation, {
          toValue: 1,
          duration: 8000,
          useNativeDriver: false,
        })
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(glowOpacity, { toValue: 0.5, duration: 2500, useNativeDriver: false }),
          Animated.timing(glowOpacity, { toValue: 0.2, duration: 2500, useNativeDriver: false }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(albumScale, { toValue: 1.01, duration: 3500, useNativeDriver: false }),
          Animated.timing(albumScale, { toValue: 1,    duration: 3500, useNativeDriver: false }),
        ])
      ).start();
    } else {
      albumArtRotation.stopAnimation();
      ringRotation.stopAnimation();
      glowOpacity.stopAnimation();
      albumScale.stopAnimation();

      Animated.parallel([
        Animated.timing(glowOpacity, { toValue: 0.15, duration: 400, useNativeDriver: false }),
        Animated.timing(albumScale,  { toValue: 1,    duration: 400, useNativeDriver: false }),
      ]).start();
    }
  }, [isPlaying]);

  useEffect(() => {
    setVolumeValue(isMuted ? 0 : volume);
  }, [volume, isMuted]);

  // ─── Helpers ─────────────────────────────────────────────────────────────────
  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercent = duration > 0 ? (position / duration) * 100 : 0;

  const handlePlayPause = () => {
    if (isPlaying) pauseTrack();
    else resumeTrack();
  };

  const handleProgressPress = (event) => {
    const { locationX } = event.nativeEvent;
    const progressBarWidth = SCREEN_WIDTH - 64;
    const newPercent = Math.max(0, Math.min(1, locationX / progressBarWidth));
    seekTo(newPercent * duration);
  };

  const handleVolumeSlide = useCallback((event) => {
    const { locationX } = event.nativeEvent;
    const sliderWidth = SCREEN_WIDTH - 120;
    const newVol = Math.max(0, Math.min(1, locationX / sliderWidth));
    setVolumeValue(newVol);
    setVolumeLevel(newVol);
  }, [setVolumeLevel]);

  // ─── Interpolations ──────────────────────────────────────────────────────────
  const rotationInterpolated = albumArtRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  const ringRotationInterpolated = ringRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const isTrackFavorite = currentTrack ? isFavorite(currentTrack.id) : false;

  // ─── Lyrics ──────────────────────────────────────────────────────────────────
  const lyricsFetchedRef = useRef(false);
  useEffect(() => {
    if (showLyrics && currentTrack && !lyricsFetchedRef.current) {
      fetchLyrics();
      lyricsFetchedRef.current = true;
    }
    if (!showLyrics) lyricsFetchedRef.current = false;
  }, [showLyrics, currentTrack]);

  const lyricsScrollRef = useRef(null);
  useEffect(() => {
    if (lyricsActiveIndex > 0 && lyricsScrollRef.current && showLyrics) {
      const scrollPosition = Math.max(0, (lyricsActiveIndex - 2) * 52);
      setTimeout(() => {
        lyricsScrollRef.current?.scrollTo({ y: scrollPosition, animated: true });
      }, 100);
    }
  }, [lyricsActiveIndex, showLyrics]);

  // ─── Render ──────────────────────────────────────────────────────────────────
  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" />

      {/* ── Background ── */}
      <View style={s.bg}>
        <LinearGradient
          colors={['#07070f', '#0d0d1e', '#0a0a18', '#070712']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        {/* Color Orbs */}
        <View style={s.orb1} />
        <View style={s.orb2} />
        <View style={s.orb3} />
      </View>

      {/* ── Header ── */}
      <SafeAreaView edges={['top']} style={s.safeHeader}>
        <View style={s.header}>
          <TouchableOpacity onPress={onClose} style={s.headerBtn}>
            <Ionicons name="chevron-down" size={24} color="rgba(255,255,255,0.8)" />
          </TouchableOpacity>

          <View style={s.headerCenter}>
            <Text style={s.headerLabel}>EN LECTURE</Text>
            <Text style={s.headerBrand}>SANAA MUSIC</Text>
          </View>

          <TouchableOpacity onPress={() => setShowOptions(!showOptions)} style={s.headerBtn}>
            <Ionicons name="ellipsis-vertical" size={20} color="rgba(255,255,255,0.8)" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* ── Main Content ── */}
      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Album Art */}
        <View style={s.albumSection}>
          {/* Outer spinning gradient ring */}
          <Animated.View style={[s.spinRing, { transform: [{ rotate: ringRotationInterpolated }] }]}>
            <LinearGradient
              colors={[BRAND_PINK, BRAND_PURPLE, BRAND_PINK, '#f59e0b', BRAND_PURPLE, BRAND_PINK]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={s.spinRingGradient}
            />
          </Animated.View>

          {/* Glow behind album */}
          <Animated.View style={[s.albumGlow, { opacity: glowOpacity }]} />

          {/* Album disc */}
          <Animated.View
            style={[
              s.albumWrapper,
              {
                transform: [
                  { rotate: rotationInterpolated },
                  { scale: albumScale },
                ],
              },
            ]}
          >
            {/* Disc outer ring */}
            <LinearGradient
              colors={[BRAND_PINK, BRAND_PURPLE, '#0d0d1e', BRAND_PURPLE, BRAND_PINK]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={s.albumDisc}
            >
              {/* Cover art */}
              <View style={s.albumCover}>
                {currentTrack?.image_url || currentTrack?.cover_art_url ? (
                  <Image
                    source={{ uri: currentTrack.image_url || currentTrack.cover_art_url }}
                    style={s.albumImage}
                    resizeMode="cover"
                  />
                ) : (
                  <LinearGradient
                    colors={['#1a1030', '#0d0d1e', '#1a1030']}
                    style={s.albumPlaceholder}
                  >
                    <Ionicons name="musical-note" size={72} color="rgba(255,255,255,0.25)" />
                  </LinearGradient>
                )}
              </View>
              {/* Center hole */}
              <View style={s.discHole} />
            </LinearGradient>
          </Animated.View>

          {/* Pulse rings */}
          <Animated.View style={[s.pulseRing1, { opacity: glowOpacity }]} />
          <Animated.View style={[s.pulseRing2, { opacity: glowOpacity }]} />
        </View>

        {/* Track Info */}
        <View style={s.trackSection}>
          <View style={s.trackInfo}>
            <Text style={s.trackTitle} numberOfLines={2}>
              {String(currentTrack?.title || 'Titre inconnu')}
            </Text>
            <Text style={s.trackArtist} numberOfLines={1}>
              {String(currentTrack?.artist_name || 'Artiste inconnu')}
            </Text>
          </View>
          <TouchableOpacity onPress={() => toggleFavorite(currentTrack)} style={s.favBtn}>
            <Ionicons
              name={isTrackFavorite ? 'heart' : 'heart-outline'}
              size={22}
              color={isTrackFavorite ? BRAND_PINK : 'rgba(255,255,255,0.5)'}
            />
          </TouchableOpacity>
        </View>

        {/* Genre tag */}
        <View style={s.tagsRow}>
          <View style={s.tagPink}>
            <Text style={s.tagTextPink}>Afrobeats</Text>
          </View>
          <View style={s.tagPurple}>
            <Text style={s.tagTextPurple}>HD 320k</Text>
          </View>
        </View>

        {/* Progress */}
        <View style={s.progressSection}>
          <TouchableOpacity
            style={s.progressTouchable}
            activeOpacity={1}
            onPress={handleProgressPress}
          >
            <View style={s.progressTrack}>
              {/* Filled portion */}
              <LinearGradient
                colors={[BRAND_PINK, BRAND_PURPLE]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[s.progressFill, { width: `${Math.max(0, Math.min(100, progressPercent))}%` }]}
              />
              {/* Thumb */}
              <View
                style={[
                  s.progressThumb,
                  { left: `${Math.max(0, Math.min(100, progressPercent))}%` },
                ]}
              />
            </View>
          </TouchableOpacity>

          <View style={s.timesRow}>
            <Text style={s.timeText}>{String(formatTime(position))}</Text>
            <Text style={s.timeText}>{String(formatTime(duration))}</Text>
          </View>
        </View>

        {/* Controls */}
        <View style={s.controls}>
          {/* Shuffle */}
          <TouchableOpacity
            style={[s.ctrlBtn, shuffleMode && s.ctrlBtnActive]}
            onPress={toggleShuffle}
          >
            <Ionicons
              name="shuffle"
              size={20}
              color={shuffleMode ? BRAND_PINK : 'rgba(255,255,255,0.5)'}
            />
          </TouchableOpacity>

          {/* Prev */}
          <TouchableOpacity style={s.ctrlBtn} onPress={previousTrack}>
            <Ionicons name="play-skip-back" size={26} color="#fff" />
          </TouchableOpacity>

          {/* Play / Pause */}
          <TouchableOpacity onPress={handlePlayPause} activeOpacity={0.85}>
            <LinearGradient
              colors={[BRAND_PINK, BRAND_PURPLE]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={s.playBtn}
            >
              <Ionicons
                name={isPlaying ? 'pause' : 'play'}
                size={30}
                color="#fff"
                style={{ marginLeft: isPlaying ? 0 : 3 }}
              />
            </LinearGradient>
          </TouchableOpacity>

          {/* Next */}
          <TouchableOpacity style={s.ctrlBtn} onPress={nextTrack}>
            <Ionicons name="play-skip-forward" size={26} color="#fff" />
          </TouchableOpacity>

          {/* Repeat */}
          <TouchableOpacity
            style={[s.ctrlBtn, repeatMode !== 'off' && s.ctrlBtnActive]}
            onPress={toggleRepeat}
          >
            <Ionicons
              name="repeat"
              size={20}
              color={repeatMode !== 'off' ? BRAND_PINK : 'rgba(255,255,255,0.5)'}
            />
            {repeatMode === 'one' && (
              <View style={s.repeatBadge}>
                <Text style={s.repeatBadgeText}>1</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Volume */}
        <View style={s.volumeRow}>
          <TouchableOpacity onPress={toggleMute}>
            <Ionicons
              name={isMuted || volumeValue === 0 ? 'volume-mute' : 'volume-high'}
              size={18}
              color="rgba(255,255,255,0.4)"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={s.volSlider}
            activeOpacity={1}
            onPress={handleVolumeSlide}
          >
            <View style={s.volTrack}>
              <View style={[s.volFill, { width: `${Math.max(0, Math.min(100, volumeValue * 100))}%` }]} />
            </View>
            <View style={[s.volThumb, { left: `${Math.max(0, Math.min(100, volumeValue * 100))}%` }]} />
          </TouchableOpacity>

          <Text style={s.volPct}>{Math.round(volumeValue * 100)}%</Text>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>

      {/* ── Options Sheet ── */}
      {showOptions && (
        <View style={s.sheetOverlay}>
          <TouchableOpacity style={s.sheetBackdrop} onPress={() => setShowOptions(false)} />
          <View style={s.sheet}>
            {/* Handle */}
            <View style={s.sheetHandle} />

            {[
              { icon: 'play-circle',  label: 'Lire ensuite',     action: () => { playNext(currentTrack); setShowOptions(false); } },
              { icon: 'list',         label: 'Ajouter à la file', action: () => { addToQueue(currentTrack); setShowOptions(false); } },
              { icon: 'text',         label: 'Paroles',           action: () => { setShowLyrics(true); setShowOptions(false); } },
              { icon: 'share-social', label: 'Partager',          action: null },
              { icon: 'download',     label: 'Télécharger',       action: null },
              { icon: 'musical-note', label: 'Égaliseur',         action: null },
            ].map((item, i) => (
              <TouchableOpacity
                key={i}
                style={s.sheetItem}
                onPress={item.action || (() => setShowOptions(false))}
              >
                <View style={s.sheetIconWrap}>
                  <Ionicons name={item.icon} size={20} color={BRAND_PINK} />
                </View>
                <Text style={s.sheetLabel}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={16} color="rgba(255,255,255,0.2)" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* ── Lyrics Sheet ── */}
      {showLyrics && (
        <View style={s.sheetOverlay}>
          <TouchableOpacity style={s.sheetBackdrop} onPress={() => setShowLyrics(false)} />
          <View style={[s.sheet, s.lyricsSheet]}>
            <View style={s.sheetHandle} />

            <View style={s.lyricsHeaderRow}>
              <Text style={s.lyricsTitle}>Paroles</Text>
              <TouchableOpacity onPress={() => setShowLyrics(false)} style={s.lyricsClose}>
                <Ionicons name="close" size={20} color="rgba(255,255,255,0.7)" />
              </TouchableOpacity>
            </View>

            {/* ── Lyrics content ── */}
            {lyricsLoading ? (
              <View style={s.lyricsCenter}>
                <Ionicons name="musical-notes-outline" size={44} color="rgba(255,255,255,0.2)" />
                <Text style={s.lyricsEmptyText}>Chargement des paroles…</Text>
              </View>
            ) : lyricsError ? (
              <View style={s.lyricsCenter}>
                <Ionicons name="alert-circle-outline" size={44} color="rgba(255,255,255,0.2)" />
                <Text style={s.lyricsEmptyText}>
                  {typeof lyricsError?.message === 'string' ? lyricsError.message : 'Erreur de chargement'}
                </Text>
              </View>
            ) : Array.isArray(lyricsDisplay) && lyricsDisplay.length > 0 ? (
              <ScrollView
                ref={lyricsScrollRef}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={s.lyricsScroll}
              >
                {lyricsDisplay.map((line, index) => (
                  <View
                    key={`lyric-${index}`}
                    style={[
                      s.lyricsLine,
                      index === lyricsActiveIndex && s.lyricsLineActive,
                    ]}
                  >
                    <Text
                      style={[
                        s.lyricsText,
                        index === lyricsActiveIndex && s.lyricsTextActive,
                      ]}
                      numberOfLines={2}
                    >
                      {String(line?.text || '')}
                    </Text>
                  </View>
                ))}
                <View style={{ height: 80 }} />
              </ScrollView>
            ) : (
              <View style={s.lyricsCenter}>
                <Ionicons name="musical-notes-outline" size={52} color="rgba(255,255,255,0.15)" />
                <Text style={s.lyricsEmptyTitle}>Paroles introuvables</Text>
                <Text style={s.lyricsEmptyText}>
                  Nous n'avons pas trouvé les paroles de ce titre.
                </Text>
              </View>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DARK_BG,
  },

  // Background
  bg: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  orb1: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(237,71,135,0.18)',
    top: -80,
    right: -80,
    // React Native doesn't support CSS filter, use a semi-transparent overlay instead
  },
  orb2: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(104,101,241,0.15)',
    bottom: 80,
    left: -100,
  },
  orb3: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(237,71,135,0.08)',
    top: '38%',
    left: '25%',
  },

  // Safe area / header
  safeHeader: {
    zIndex: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 4 : 12,
    paddingBottom: 8,
  },
  headerBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.3)',
    letterSpacing: 2.5,
  },
  headerBrand: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 2,
    // Gradient text not natively supported — use a contrasting color
    color: BRAND_PINK,
    marginTop: 1,
  },

  // Scroll
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 20 },

  // ── Album Art ──
  albumSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 24,
    paddingBottom: 8,
    position: 'relative',
  },

  // Outer spinning gradient ring (conic-like via LinearGradient)
  spinRing: {
    position: 'absolute',
    width: ALBUM_SIZE + 24,
    height: ALBUM_SIZE + 24,
    borderRadius: (ALBUM_SIZE + 24) / 2,
    overflow: 'hidden',
  },
  spinRingGradient: {
    width: '100%',
    height: '100%',
  },

  // Glow
  albumGlow: {
    position: 'absolute',
    width: ALBUM_SIZE + 40,
    height: ALBUM_SIZE + 40,
    borderRadius: (ALBUM_SIZE + 40) / 2,
    backgroundColor: BRAND_PINK,
    // soft glow via opacity
  },

  // Disc wrapper
  albumWrapper: {
    width: ALBUM_SIZE,
    height: ALBUM_SIZE,
    borderRadius: ALBUM_SIZE / 2,
    overflow: 'hidden',
    elevation: 20,
    shadowColor: BRAND_PURPLE,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    zIndex: 2,
  },
  albumDisc: {
    width: '100%',
    height: '100%',
    borderRadius: ALBUM_SIZE / 2,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  albumCover: {
    width: '100%',
    height: '100%',
    borderRadius: ALBUM_SIZE / 2 - 8,
    overflow: 'hidden',
  },
  albumImage: {
    width: '100%',
    height: '100%',
  },
  albumPlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Center vinyl hole
  discHole: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: DARK_BG,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.15)',
  },

  // Pulse rings
  pulseRing1: {
    position: 'absolute',
    width: ALBUM_SIZE + 60,
    height: ALBUM_SIZE + 60,
    borderRadius: (ALBUM_SIZE + 60) / 2,
    borderWidth: 1,
    borderColor: BRAND_PINK,
  },
  pulseRing2: {
    position: 'absolute',
    width: ALBUM_SIZE + 100,
    height: ALBUM_SIZE + 100,
    borderRadius: (ALBUM_SIZE + 100) / 2,
    borderWidth: 1,
    borderColor: BRAND_PURPLE,
  },

  // ── Track Info ──
  trackSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 28,
    marginTop: 24,
  },
  trackInfo: { flex: 1 },
  trackTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.4,
    lineHeight: 30,
    marginBottom: 6,
  },
  trackArtist: {
    fontSize: 15,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.45)',
  },
  favBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(237,71,135,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(237,71,135,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },

  // Genre tags
  tagsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 28,
    marginTop: 12,
  },
  tagPink: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: 'rgba(237,71,135,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(237,71,135,0.25)',
  },
  tagTextPink: {
    fontSize: 11,
    fontWeight: '700',
    color: BRAND_PINK,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  tagPurple: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: 'rgba(104,101,241,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(104,101,241,0.25)',
  },
  tagTextPurple: {
    fontSize: 11,
    fontWeight: '700',
    color: '#8b87f5',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },

  // ── Progress ──
  progressSection: {
    paddingHorizontal: 28,
    marginTop: 24,
  },
  progressTouchable: {
    marginBottom: 10,
  },
  progressTrack: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 2,
    position: 'relative',
    overflow: 'visible',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressThumb: {
    position: 'absolute',
    top: -5,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#fff',
    marginLeft: -7,
    shadowColor: BRAND_PINK,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 4,
  },
  timesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.35)',
    fontVariant: ['tabular-nums'],
  },

  // ── Controls ──
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    marginTop: 28,
    paddingHorizontal: 20,
  },
  ctrlBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctrlBtnActive: {
    backgroundColor: 'rgba(237,71,135,0.12)',
    borderColor: 'rgba(237,71,135,0.35)',
  },
  playBtn: {
    width: 76,
    height: 76,
    borderRadius: 38,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: BRAND_PINK,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.55,
    shadowRadius: 20,
    elevation: 12,
  },
  repeatBadge: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: BRAND_PURPLE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  repeatBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#fff',
  },

  // ── Volume ──
  volumeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 28,
    marginTop: 22,
    gap: 14,
  },
  volSlider: {
    flex: 1,
    height: 40,
    justifyContent: 'center',
  },
  volTrack: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 2,
    overflow: 'visible',
    position: 'relative',
  },
  volFill: {
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderRadius: 2,
  },
  volThumb: {
    position: 'absolute',
    top: -6,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#fff',
    marginLeft: -8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 3,
  },
  volPct: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.35)',
    minWidth: 38,
    textAlign: 'right',
  },

  // ── Bottom Sheet (Options + Lyrics) ──
  sheetOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    zIndex: 1000,
  },
  sheetBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.65)',
  },
  sheet: {
    backgroundColor: '#111124',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 40 : 28,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderBottomWidth: 0,
  },
  lyricsSheet: {
    maxHeight: '72%',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignSelf: 'center',
    marginBottom: 20,
  },
  sheetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  sheetIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(237,71,135,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  sheetLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },

  // ── Lyrics ──
  lyricsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  lyricsTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#fff',
  },
  lyricsClose: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lyricsScroll: {
    paddingTop: 12,
  },
  lyricsLine: {
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
    marginBottom: 4,
  },
  lyricsLineActive: {
    backgroundColor: 'rgba(237,71,135,0.08)',
  },
  lyricsText: {
    fontSize: 17,
    fontWeight: '400',
    color: 'rgba(255,255,255,0.35)',
    textAlign: 'center',
    lineHeight: 26,
  },
  lyricsTextActive: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
    lineHeight: 28,
    textShadowColor: 'rgba(237,71,135,0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  lyricsCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    gap: 12,
  },
  lyricsEmptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.8)',
  },
  lyricsEmptyText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.35)',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 16,
  },
});

// ─── No-auth styles ───────────────────────────────────────────────────────────
const stylesNoAuth = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DARK_BG,
  },
  safeArea: { flex: 1 },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    padding: 40,
  },
  emptyIconRing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(237,71,135,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(237,71,135,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.3,
  },
  emptySubtitle: {
    fontSize: 15,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.4)',
    textAlign: 'center',
    lineHeight: 22,
  },
});
