import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ScrollView,
  Animated,
  Image,
  StyleSheet,
  Dimensions,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../styles/sharedStyles';
import { useMusicPlayer } from '../contexts/AuthContext';
import { audioAPI, recommendationAPI } from '../services/api';

const { width } = Dimensions.get('window');
const {
  primary,
  primaryLight,
  secondary,
  secondaryLight,
  secondaryDark,
  accent,
  accentLight,
  background,
  text,
  card,
} = colors;

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'BON MATIN';
  if (hour < 18) return 'BONNE APRÈS-MIDI';
  return 'BONNE SOIRÉE';
};

const getRandomColor = (index = 0) => {
  const brandColors = [primary, primaryLight, accent, accentLight];
  return brandColors[index % brandColors.length];
};

const SectionHeader = ({ title, onSeeAll }) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {onSeeAll && (
      <TouchableOpacity onPress={onSeeAll} style={styles.seeAllBtn}>
        <Text style={styles.seeAllText}>Voir tout</Text>
        <Ionicons name="chevron-forward" size={14} color="#9290f7" />
      </TouchableOpacity>
    )}
  </View>
);

// Premium Card with play button overlay
const PremiumTrackCard = ({ item, onPress, index }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [isPressed, setIsPressed] = useState(false);
  const coverUrl = item.thumbnail_url || item.cover_art_url || item.image_url;
  const cardColor = getRandomColor(index);

  const handlePressIn = () => {
    setIsPressed(true);
    Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    setIsPressed(false);
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={[styles.trackCardWrapper, { transform: [{ scale: scaleAnim }] }]}>
      <Pressable onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut} style={styles.trackCard}>
        <View style={styles.trackImageContainer}>
          {coverUrl ? (
            <Image source={{ uri: coverUrl }} style={styles.trackImage} />
          ) : (
            <View style={[styles.trackImagePlaceholder, { backgroundColor: cardColor }]}>
              <Ionicons name="musical-notes" size={32} color="rgba(255,255,255,0.4)" />
            </View>
          )}
          <View style={[styles.playOverlay, isPressed && styles.playOverlayVisible]}>
            <View style={styles.trackPlayCircle}>
              <Ionicons name="play" size={16} color="#fff" />
            </View>
          </View>
        </View>
        <View style={styles.trackInfo}>
          <Text style={styles.trackTitle} numberOfLines={1}>{item.title || 'Untitled'}</Text>
          <Text style={styles.trackArtist} numberOfLines={1}>{item.artist_name || 'Unknown'}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const MixCard = ({ title, subtitle, color, index, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.96, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();
  };

  const notes = [
    { height: 18 },
    { height: 12 },
    { height: 22 },
    { height: 9 },
  ];

  return (
    <Animated.View style={[styles.mixCard, { transform: [{ scale: scaleAnim }] }]}>
      <Pressable onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut} style={styles.mixContent}>
        <View style={[styles.mixImage, { backgroundColor: color || 'linear-gradient(135deg,#ed4787,#6865f1)' }]}>
          <View style={styles.mixShimmer} />
          <View style={styles.mixArtNotes}>
            {notes.map((note, i) => (
              <View key={i} style={[styles.mixNote, { height: note.height }]} />
            ))}
          </View>
          <View style={styles.mixPlayBtn}>
            <Ionicons name="play" size={12} color="#fff" />
          </View>
        </View>
        <View style={styles.mixInfo}>
          <Text style={styles.mixTitle} numberOfLines={1}>{title}</Text>
          {subtitle && <Text style={styles.mixSubtitle} numberOfLines={1}>{subtitle}</Text>}
        </View>
      </Pressable>
    </Animated.View>
  );
};

const QuickAccessItem = ({ icon, color, iconColor, label, onPress, index }) => {
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      style={[styles.quickItem, pressed && styles.quickItemPressed]}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={onPress}
    >
      <View style={[styles.quickIcon, { backgroundColor: color }]}>
        <Ionicons name={icon} size={14} color={iconColor} />
      </View>
      <Text style={styles.quickText} numberOfLines={1}>{label}</Text>
    </Pressable>
  );
};

// Animated header with parallax
const AnimatedHeader = () => {
  const scrollY = useRef(new Animated.Value(0)).current;
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View style={[styles.header, { opacity: headerOpacity }]}>
      <Text style={styles.headerTitle}>Home</Text>
      <View style={styles.headerActions}>
        <TouchableOpacity style={styles.headerBtn}>
          <Ionicons name="search" size={20} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerBtn}>
          <Ionicons name="notifications-outline" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

export default function HomeScreen({ navigation }) {
  const { playTrack, openPlayerModal, recentlyPlayed, isPlaying, currentTrack } = useMusicPlayer();
  const [madeForYou, setMadeForYou] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasAutoPlayed, setHasAutoPlayed] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    loadData();
    animateIn();
  }, []);

  const animateIn = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start();
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [madeRes, trendingRes] = await Promise.allSettled([
        recommendationAPI.getAll({ limit: 10 }),
        audioAPI.getTrending({ limit: 10 }),
      ]);
      if (madeRes.status === 'fulfilled') setMadeForYou(madeRes.value.data || []);
      if (trendingRes.status === 'fulfilled') setTrending(trendingRes.value.data || []);
    } catch (error) {
      console.log('Using fallback data (API unavailable)');
    } finally {
      setLoading(false);
    }
  };

  const handlePlay = (track, list) => {
    if (currentTrack?.id === track.id) {
      openPlayerModal();
    } else {
      playTrack(track, list);
      openPlayerModal();
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        scrollEventThrottle={16}
      >
        {/* Main Header */}
        <View style={styles.mainHeader}>
          <View style={styles.headerLeft}>
            <View>
              <Text style={styles.greetingTime}>BON MATIN</Text>
              <Text style={styles.greeting}>Bonjour, Koffi 👋</Text>
              <Text style={styles.greetingSub}>Qu'est-ce qu'on écoute aujourd'hui ?</Text>
            </View>
            <View style={styles.headerIcons}>
              <TouchableOpacity style={styles.iconBtn}>
                <Ionicons name="notifications-outline" size={18} color="rgba(255,255,255,0.7)" />
              </TouchableOpacity>
              <View style={styles.avatarBtn}>
                <Text style={styles.avatarText}>K</Text>
              </View>
            </View>
          </View>
          {/* Premium badge */}
          <View style={styles.premiumBadge}>
            <View style={styles.premiumDot} />
            <Text style={styles.premiumText}>Premium · Actif</Text>
          </View>
        </View>

        {/* Search Bar */}
        <TouchableOpacity 
          style={styles.homeSearchBar}
          onPress={() => navigation.navigate('Browse')}
        >
          <Ionicons name="search" size={16} color="rgba(255,255,255,0.3)" />
          <Text style={styles.homeSearchPlaceholder}>Titres, artistes, albums…</Text>
          <View style={styles.searchKbd}>⌘K</View>
        </TouchableOpacity>

        {/* Quick Access Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillsContainer}
        >
          <QuickAccessItem 
            icon="heart" 
            color="rgba(237,71,135,0.2)" 
            iconColor="#ed4787"
            label="Favoris" 
            onPress={() => navigation.navigate('LikedSongs')} 
            index={0} 
          />
          <QuickAccessItem 
            icon="people" 
            color="rgba(104,101,241,0.2)" 
            iconColor="#9290f7"
            label="Artistes" 
            onPress={() => navigation.navigate('FollowedArtists')} 
            index={1} 
          />
          <QuickAccessItem 
            icon="albums" 
            color="rgba(245,158,11,0.15)" 
            iconColor="#f59e0b"
            label="Albums" 
            onPress={() => {}} 
            index={2} 
          />
          <QuickAccessItem 
            icon="download" 
            color="rgba(16,185,129,0.15)" 
            iconColor="#10b981"
            label="Téléchargés" 
            onPress={() => {}} 
            index={3} 
          />
          <QuickAccessItem 
            icon="musical-notes" 
            color="rgba(237,71,135,0.15)" 
            iconColor="#ed4787"
            label="Playlists" 
            onPress={() => {}} 
            index={4} 
          />
        </ScrollView>

        {/* Your Top Mixes */}
        <View style={styles.section}>
          <SectionHeader title="Vos top mixes" />
          <View style={styles.mixesGrid}>
            <MixCard title="Daily Mix" subtitle="Fait pour vous" color="linear-gradient(135deg,#ed4787,#6865f1)" index={0} onPress={() => {}} />
            <MixCard title="Discover Weekly" subtitle="Mis à jour Sam" color="linear-gradient(135deg,#6865f1,#0d0d3a)" index={1} onPress={() => {}} />
            <MixCard title="Release Radar" subtitle="Nouveautés" color="linear-gradient(135deg,#f59e0b,#ed4787)" index={2} onPress={() => {}} />
            <MixCard title="On Repeat" subtitle="Vos favoris" color="linear-gradient(135deg,#10b981,#6865f1)" index={3} onPress={() => {}} />
          </View>
        </View>

        {/* Made For You */}
        {madeForYou.length > 0 && (
          <View style={styles.section}>
            <SectionHeader title="Fait pour vous" onSeeAll={() => {}} />
            <FlatList
              data={madeForYou.slice(0, 5)}
              renderItem={({ item, index }) => (
                <PremiumTrackCard item={item} index={index} onPress={() => handlePlay(item, madeForYou)} />
              )}
              keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            />
          </View>
        )}

        {/* Recently Played */}
        {recentlyPlayed && recentlyPlayed.length > 0 && (
          <View style={styles.section}>
            <SectionHeader title="Récemment joués" />
            <FlatList
              data={recentlyPlayed.slice(0, 6)}
              renderItem={({ item, index }) => (
                <PremiumTrackCard item={item} index={index} onPress={() => handlePlay(item, recentlyPlayed)} />
              )}
              keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            />
          </View>
        )}

        {/* Trending */}
        {trending.length > 0 && (
          <View style={styles.section}>
            <SectionHeader title="Tendances 🔥" onSeeAll={() => navigation.navigate('Listen')} />
            <FlatList
              data={trending.slice(0, 5)}
              renderItem={({ item, index }) => (
                <PremiumTrackCard item={item} index={index} onPress={() => handlePlay(item, trending)} />
              )}
              keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            />
          </View>
        )}

        {/* Bottom spacing */}
        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07070f' },
  scrollContent: { paddingTop: 0, paddingBottom: 20 },
  mainHeader: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  greeting: { 
    fontSize: 26, 
    fontWeight: '900', 
    color: '#fff',
    letterSpacing: -0.6,
    lineHeight: 28,
  },
  headerIcons: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 38, height: 38, borderRadius: 19, 
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'linear-gradient(135deg, #ed4787, #6865f1)',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  avatarText: {
    fontSize: 14, fontWeight: '800', color: '#fff',
  },
  greetingTime: {
    fontSize: 12, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.28)',
    marginBottom: 3,
  },
  greetingSub: {
    fontSize: 13, fontWeight: '500', color: 'rgba(255,255,255,0.38)',
    marginTop: 3,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: 'rgba(237,71,135,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(237,71,135,0.3)',
    marginBottom: 14,
    alignSelf: 'flex-start',
  },
  premiumDot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: '#ed4787',
  },
  premiumText: {
    fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase',
    color: '#ed4787',
  },
  homeSearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    marginHorizontal: 24,
    marginTop: 0,
    marginBottom: 20,
    paddingHorizontal: 18,
    height: 48,
  },
  homeSearchPlaceholder: {
    marginLeft: 12,
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.28)',
  },
  searchKbd: {
    marginLeft: 'auto',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.3)',
    letterSpacing: 0.5,
  },
  header: {
    position: 'absolute', top: 0, left: 0, right: 0, zIndex: 100,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10,
    backgroundColor: background.primary, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#fff' },
  headerActions: { flexDirection: 'row', gap: 8 },
  headerBtn: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: card,
    justifyContent: 'center', alignItems: 'center',
  },
  pillsContainer: { 
    paddingHorizontal: 24, 
    paddingBottom: 4,
    marginBottom: 8,
    gap: 8,
    flexDirection: 'row',
  },
  quickItem: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  quickItemPressed: { backgroundColor: 'rgba(255,255,255,0.09)' },
  quickIcon: {
    width: 26, height: 26, borderRadius: 8, 
    justifyContent: 'center', alignItems: 'center',
  },
  quickText: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.8)' },
  section: { marginTop: 26 },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 24, marginBottom: 16,
  },
  sectionTitle: { 
    fontSize: 19, 
    fontWeight: '800', 
    color: '#fff',
    letterSpacing: -0.3,
  },
  seeAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  seeAllText: { 
    fontSize: 12, 
    fontWeight: '600', 
    color: '#ed4787',
  },
  horizontalList: { paddingLeft: 24 },
  mixesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 24,
    gap: 10,
  },
  mixCard: { width: '48%', marginBottom: 16 },
  mixContent: {},
  mixImage: {
    aspectRatio: 1,
    borderRadius: 16,
    marginBottom: 0,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  mixShimmer: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  mixArtNotes: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    alignSelf: 'flex-start',
    marginTop: 'auto',
    marginBottom: 'auto',
  },
  mixNote: {
    width: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  mixPlayBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mixInfo: { paddingVertical: 10, paddingHorizontal: 12 },
  mixTitle: { fontSize: 13, fontWeight: '700', color: '#fff', marginBottom: 2 },
  mixSubtitle: { fontSize: 11, color: 'rgba(255,255,255,0.35)', fontWeight: '500' },
  trackCardWrapper: { marginRight: 14 },
  trackCard: { width: 148 },
  trackImageContainer: {
    width: 148, height: 148, borderRadius: 14, overflow: 'hidden', marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 8, elevation: 8,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  trackImage: { width: '100%', height: '100%' },
  trackImagePlaceholder: {
    width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center',
  },
  playOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center', alignItems: 'center',
    opacity: 0,
  },
  playOverlayVisible: { opacity: 1 },
  trackPlayCircle: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#ed4787',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#ed4787', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5, shadowRadius: 16, elevation: 8,
  },
  playBtnContainerVisible: { opacity: 1 },
  trackInfo: { paddingHorizontal: 0 },
  trackTitle: { fontSize: 13, fontWeight: '700', color: '#fff', marginBottom: 3 },
  trackArtist: { fontSize: 11, color: 'rgba(255,255,255,0.38)', fontWeight: '500' },
});