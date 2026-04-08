import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ScrollView,
  Image,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../styles/sharedStyles';
import { audioAPI, videoAPI, chartAPI, artistAPI } from '../services/api';
import { useMusicPlayer } from '../contexts/AuthContext';

const { width } = Dimensions.get('window');
const SANAA_PINK = '#ed4787';
const SANAA_PURPLE = '#6865f1';

const GENRE_TAGS = [
  { id: 'all', name: 'Tout' },
  { id: 'pop', name: 'Pop' },
  { id: 'rock', name: 'Rock' },
  { id: 'hip-hop', name: 'Hip-Hop' },
  { id: 'afrobeats', name: 'Afrobeats' },
  { id: 'r&b', name: 'R&B' },
  { id: 'electronic', name: 'Electronic' },
  { id: 'reggae', name: 'Reggae' },
  { id: 'classical', name: 'Classical' },
  { id: 'jazz', name: 'Jazz' },
];

const GENRE_COLORS = [
  ['#ed4787', '#6865f1'],
  ['#6865f1', '#10b981'],
  ['#f59e0b', '#ed4787'],
  ['#10b981', '#6865f1'],
  ['#ed4787', '#f59e0b'],
  ['#6865f1', '#f59e0b'],
  ['#10b981', '#ed4787'],
  ['#f59e0b', '#6865f1'],
  ['#ed4787', '#10b981'],
];

// Hardcoded data from HTML mockup
const MOCK_TRENDING_TRACKS = [
  { 
    id: '1',
    title: 'Dombolo', 
    artist_name: 'Fally Ipupa', 
    thumbnail_url: null,
    cover_art_url: null,
    duration_seconds: 245,
    color: 'linear-gradient(135deg,#ed4787,#6865f1)' 
  },
  { 
    id: '2',
    title: 'Ye', 
    artist_name: 'Burna Boy', 
    thumbnail_url: null,
    cover_art_url: null,
    duration_seconds: 210,
    color: 'linear-gradient(135deg,#6865f1,#10b981)' 
  },
  { 
    id: '3',
    title: 'Wololo', 
    artist_name: 'Tiwa Savage', 
    thumbnail_url: null,
    cover_art_url: null,
    duration_seconds: 198,
    color: 'linear-gradient(135deg,#f59e0b,#ed4787)' 
  },
  { 
    id: '4',
    title: 'Nakombela', 
    artist_name: 'Serge Beynaud', 
    thumbnail_url: null,
    cover_art_url: null,
    duration_seconds: 203,
    color: 'linear-gradient(135deg,#10b981,#6865f1)' 
  },
  { 
    id: '5',
    title: 'Kolo', 
    artist_name: "Innoss'B", 
    thumbnail_url: null,
    cover_art_url: null,
    duration_seconds: 195,
    color: 'linear-gradient(135deg,#ed4787,#f59e0b)' 
  },
];

const MOCK_TRENDING_VIDEOS = [
  { 
    id: '1',
    title: 'Dombolo (Clip Officiel)', 
    artist_name: 'Fally Ipupa', 
    thumbnail_url: null,
    duration_seconds: 272,
    color: 'linear-gradient(135deg,#1a1030,#6865f1)' 
  },
  { 
    id: '2',
    title: 'Lagos Love Story', 
    artist_name: 'Wizkid', 
    thumbnail_url: null,
    duration_seconds: 348,
    color: 'linear-gradient(135deg,#1a300a,#10b981)' 
  },
  { 
    id: '3',
    title: 'Makossa Night', 
    artist_name: 'Charlotte Dipanda', 
    thumbnail_url: null,
    duration_seconds: 370,
    color: 'linear-gradient(135deg,#30150a,#f59e0b)' 
  },
  { 
    id: '4',
    title: 'Nairobi Groove', 
    artist_name: 'Sauti Sol', 
    thumbnail_url: null,
    duration_seconds: 257,
    color: 'linear-gradient(135deg,#0a2030,#6865f1)' 
  },
];

// Helper function to extract first color from gradient string
const extractFirstColor = (gradientString) => {
  if (!gradientString) return '#ed4787';
  const match = gradientString.match(/#([0-9a-fA-F]{6})/);
  return match ? `#${match[1]}` : '#ed4787';
};

export default function SearchScreen({ navigation }) {
  const { playTrack, openPlayerModal, currentTrack } = useMusicPlayer();

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchType, setSearchType] = useState('all'); // 'all', 'audio', 'video'
  const [selectedGenre, setSelectedGenre] = useState('all');

  // Data state
  const [trendingAudio, setTrendingAudio] = useState([]);
  const [trendingVideos, setTrendingVideos] = useState([]);
  const [searchResults, setSearchResults] = useState({ audio: [], video: [], artists: [] });
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      // Use hardcoded data instead of API calls
      setTrendingAudio(MOCK_TRENDING_TRACKS);
      setTrendingVideos(MOCK_TRENDING_VIDEOS);
    } catch (error) {
      console.log('Using fallback data');
    } finally {
      setLoading(false);
    }
  };

  const performSearch = useCallback(async (query) => {
    if (!query.trim()) {
      setSearchResults({ audio: [], video: [], artists: [] });
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    setSearchLoading(true);
    try {
      const [audioRes, videoRes, artistRes] = await Promise.allSettled([
        searchType !== 'video' 
          ? audioAPI.search(query, { limit: 20, genre: selectedGenre !== 'all' ? selectedGenre : undefined }) 
          : Promise.resolve({ status: 'fulfilled', value: { success: true, data: [] } }),
        searchType !== 'audio' 
          ? videoAPI.search(query, { limit: 20 }) 
          : Promise.resolve({ status: 'fulfilled', value: { success: true, data: [] } }),
        artistAPI.search(query, { limit: 10 }),
      ]);

      setSearchResults({
        audio: audioRes.status === 'fulfilled' && audioRes.value.success ? audioRes.value.data : [],
        video: videoRes.status === 'fulfilled' && videoRes.value.success ? videoRes.value.data : [],
        artists: artistRes.status === 'fulfilled' && artistRes.value.success ? artistRes.value.data : [],
      });
    } catch (error) {
      console.log('Search error:', error);
    } finally {
      setSearchLoading(false);
    }
  }, [searchType, selectedGenre]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery) {
        performSearch(searchQuery);
      } else {
        setIsSearching(false);
        setSearchResults({ audio: [], video: [], artists: [] });
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery, performSearch]);

  const handlePlayTrack = (track, index) => {
    const trackList = searchType === 'video' ? searchResults.video :
                      searchType === 'audio' ? searchResults.audio :
                      [...searchResults.audio, ...searchResults.video];
    if (currentTrack?.id === track.id) {
      openPlayerModal();
    } else {
      playTrack(track, trackList);
      openPlayerModal();
    }
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderSearchTypeTab = (type, label, icon) => {
    const isActive = searchType === type;
    return (
      <TouchableOpacity
        style={styles.searchTypeTab}
        onPress={() => {
          setSearchType(type);
          if (searchQuery) performSearch(searchQuery);
        }}
      >
        {isActive ? (
          <LinearGradient
            colors={[SANAA_PINK, SANAA_PURPLE]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.searchTypeTabActive}
          >
            <View style={styles.searchTypeTabContent}>
              <Ionicons name={icon} size={14} color="#fff" />
              <Text style={styles.searchTypeTabTextActive}>{label}</Text>
            </View>
          </LinearGradient>
        ) : (
          <View style={styles.searchTypeTabInactive}>
            <Ionicons name={icon} size={14} color="rgba(255,255,255,0.55)" />
            <Text style={styles.searchTypeTabText}>{label}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderAudioItem = ({ item, index }) => (
    <TouchableOpacity
      style={styles.resultItem}
      onPress={() => handlePlayTrack(item, index)}
      activeOpacity={0.9}
    >
      <View style={styles.resultImageContainer}>
        {item.thumbnail_url || item.cover_art_url ? (
          <Image
            source={{ uri: item.thumbnail_url || item.cover_art_url }}
            style={styles.resultImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.resultImagePlaceholder}>
            <Ionicons name="musical-notes" size={24} color="#888" />
          </View>
        )}
        <View style={styles.resultPlayDot}>
          <Ionicons name="play" size={10} color="#fff" />
        </View>
      </View>
      <View style={styles.resultInfo}>
        <Text style={styles.resultTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.resultSubtitle} numberOfLines={1}>{item.artist_name}</Text>
      </View>
      <Text style={styles.resultDuration}>{formatDuration(item.duration_seconds)}</Text>
    </TouchableOpacity>
  );

  const renderVideoItem = ({ item }) => (
    <TouchableOpacity
      style={styles.resultItem}
      onPress={() => navigation.navigate('Watch', { videoId: item.id })}
      activeOpacity={0.9}
    >
      <View style={[styles.resultImageContainer, { borderRadius: 10 }]}>
        {item.thumbnail_url ? (
          <Image source={{ uri: item.thumbnail_url }} style={styles.resultImage} resizeMode="cover" />
        ) : (
          <View style={[styles.resultImagePlaceholder, { backgroundColor: '#1a1030' }]}>
            <Ionicons name="videocam" size={22} color="rgba(255,255,255,0.5)" />
          </View>
        )}
        <View style={styles.resultDurationBadge}>
          <Text style={styles.resultDurationBadgeText}>{formatDuration(item.duration_seconds)}</Text>
        </View>
      </View>
      <View style={styles.resultInfo}>
        <Text style={styles.resultTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.resultSubtitle} numberOfLines={1}>{item.artist_name}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderArtistItem = ({ item }) => (
    <TouchableOpacity style={styles.artistResultItem} activeOpacity={0.9}>
      <View style={styles.artistResultImage}>
        {item.avatar_url ? (
          <Image source={{ uri: item.avatar_url }} style={styles.artistResultImageInner} resizeMode="cover" />
        ) : (
          <View style={styles.artistResultImagePlaceholder}>
            <Ionicons name="person" size={24} color="rgba(255,255,255,0.6)" />
          </View>
        )}
      </View>
      <View style={styles.resultInfo}>
        <Text style={styles.resultTitle}>{item.stage_name}</Text>
        <Text style={styles.resultSubtitle}>{item.country || 'Artiste'}</Text>
      </View>
      <View style={styles.artistBadge}>
        <Text style={styles.artistBadgeText}>ARTISTE</Text>
      </View>
    </TouchableOpacity>
  );

  const renderGenreTag = (genre) => (
    <TouchableOpacity
      key={genre.id}
      style={[styles.genreTag, selectedGenre === genre.id && styles.genreTagActive]}
      onPress={() => setSelectedGenre(genre.id)}
    >
      <Text style={[styles.genreTagText, selectedGenre === genre.id && styles.genreTagTextActive]}>
        {genre.name}
      </Text>
    </TouchableOpacity>
  );

  const renderEmptySearch = () => (
    <View style={styles.emptySearchContainer}>
      <View style={styles.emptyIconCircle}>
        <Ionicons name="search" size={44} color="rgba(255,255,255,0.25)" />
      </View>
      <Text style={styles.emptySearchTitle}>Que veulent-elles découvrir ?</Text>
      <Text style={styles.emptySearchSubtitle}>
        Recherchez des titres, artistes,{'\n'}albums ou vidéos
      </Text>
    </View>
  );

  const renderNoResults = () => (
    <View style={styles.emptySearchContainer}>
      <View style={styles.emptyIconCircle}>
        <Ionicons name="musical-notes-outline" size={44} color="rgba(255,255,255,0.2)" />
      </View>
      <Text style={styles.emptySearchTitle}>Aucun résultat</Text>
      <Text style={styles.emptySearchSubtitle}>
        Essayez d'autres mots-clés ou genres
      </Text>
    </View>
  );

  const renderSearchResults = () => {
    const hasResults = searchResults.audio.length > 0 || 
                      searchResults.video.length > 0 || 
                      searchResults.artists.length > 0;

    if (searchLoading) {
      return (
        <View style={styles.searchLoadingContainer}>
          <View style={[styles.emptyIconCircle, { borderColor: 'rgba(237,71,135,0.3)' }]}>
            <ActivityIndicator size="small" color={SANAA_PINK} />
          </View>
          <Text style={[styles.emptySearchTitle, { fontSize: 17 }]}>Recherche en cours…</Text>
          <Text style={styles.emptySearchSubtitle}>On fouille toute la bibliothèque</Text>
        </View>
      );
    }

    if (!hasResults && isSearching) {
      return renderNoResults();
    }

    return (
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.resultsScroll}>
        {/* Artists */}
        {searchResults.artists.length > 0 && (
          <View style={styles.searchSection}>
            <Text style={styles.searchSectionTitle}>Artistes</Text>
            {searchResults.artists.map((item, index) => (
              <React.Fragment key={item.id || index}>
                {renderArtistItem({ item })}
              </React.Fragment>
            ))}
          </View>
        )}

        {/* Songs */}
        {(searchType === 'all' || searchType === 'audio') && searchResults.audio.length > 0 && (
          <View style={styles.searchSection}>
            <Text style={styles.searchSectionTitle}>Titres</Text>
            {searchResults.audio.map((item, index) => (
              <React.Fragment key={item.id || index}>
                {renderAudioItem({ item, index })}
              </React.Fragment>
            ))}
          </View>
        )}

        {/* Videos */}
        {(searchType === 'all' || searchType === 'video') && searchResults.video.length > 0 && (
          <View style={styles.searchSection}>
            <Text style={styles.searchSectionTitle}>Vidéos</Text>
            {searchResults.video.map((item) => (
              <React.Fragment key={item.id}>
                {renderVideoItem({ item })}
              </React.Fragment>
            ))}
          </View>
        )}
        <View style={styles.bottomPadding} />
      </ScrollView>
    );
  };

  const renderBrowseContent = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.browseScroll}>
      {/* Search Type Tabs - Glass */}
      <View style={styles.searchTypeContainer}>
        {renderSearchTypeTab('all', 'Tout', 'grid')}
        {renderSearchTypeTab('audio', 'Musique', 'musical-notes')}
        {renderSearchTypeTab('video', 'Vidéos', 'videocam')}
      </View>

      {/* Genre Tags */}
      <View style={styles.genreTagsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.genreTagsScroll}>
          <View style={styles.genreTagsRow}>
            {GENRE_TAGS.map(renderGenreTag)}
          </View>
        </ScrollView>
      </View>

      {/* Trending Music */}
      <View style={styles.contentSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Tendances 🔥</Text>
          <TouchableOpacity style={styles.seeAllButton}>
            <Text style={styles.seeAllText}>Voir tout</Text>
            <Ionicons name="chevron-forward" size={13} color="#9290f7" />
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.trendingRow}>
            {trendingAudio.map((item, index) => (
              <TouchableOpacity
                key={item.id || index}
                style={styles.trendingCard}
                onPress={() => handlePlayTrack(item, index)}
                activeOpacity={0.92}
              >
                <View style={styles.trendingImageContainer}>
                  {item.thumbnail_url || item.cover_art_url ? (
                    <Image 
                      source={{ uri: item.thumbnail_url || item.cover_art_url }} 
                      style={styles.trendingImage} 
                      resizeMode="cover" 
                    />
                  ) : (
                    <View style={[styles.trendingImagePlaceholder, { backgroundColor: extractFirstColor(item.color) }]}>
                      <Ionicons name="musical-notes" size={36} color="rgba(255,255,255,0.35)" />
                    </View>
                  )}
                  <View style={styles.trendingPlayButton}>
                    <Ionicons name="play" size={14} color="#fff" />
                  </View>
                </View>
                <Text style={styles.trendingTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.trendingSubtitle} numberOfLines={1}>{item.artist_name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Trending Videos */}
      <View style={styles.contentSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Vidéos populaires</Text>
          <TouchableOpacity style={styles.seeAllButton}>
            <Text style={styles.seeAllText}>Voir tout</Text>
            <Ionicons name="chevron-forward" size={13} color="#9290f7" />
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.trendingRow}>
            {trendingVideos.map((item, index) => (
              <TouchableOpacity
                key={item.id || index}
                style={styles.trendingVideoCard}
                onPress={() => navigation.navigate('Watch', { videoId: item.id })}
                activeOpacity={0.92}
              >
                <View style={styles.trendingImageContainer}>
                  {item.thumbnail_url ? (
                    <Image source={{ uri: item.thumbnail_url }} style={styles.trendingImage} resizeMode="cover" />
                  ) : (
                    <View style={[styles.trendingImagePlaceholder, { backgroundColor: extractFirstColor(item.color) }]}>
                      <Ionicons name="videocam" size={34} color="rgba(255,255,255,0.4)" />
                    </View>
                  )}
                  <View style={styles.videoPlayOverlay}>
                    <View style={styles.videoPlayCircle}>
                      <Ionicons name="play" size={14} color="#fff" />
                    </View>
                  </View>
                  <View style={styles.videoDurationBadge}>
                    <Text style={styles.videoDurationText}>{formatDuration(item.duration_seconds)}</Text>
                  </View>
                </View>
                <Text style={styles.trendingTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.trendingSubtitle} numberOfLines={1}>{item.artist_name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Browse by Genre */}
      <View style={styles.contentSection}>
        <Text style={styles.sectionTitle}>Parcourir par genre</Text>
        <View style={styles.genreGrid}>
          {GENRE_TAGS.filter(g => g.id !== 'all').map((genre, index) => (
            <TouchableOpacity key={genre.id} style={styles.genreCard}>
              <LinearGradient
                colors={GENRE_COLORS[index % GENRE_COLORS.length]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.genreCardGradient}
              >
                <View style={styles.genreCardShimmer} />
                <Text style={styles.genreCardText}>{genre.name}</Text>
                <View style={styles.genreNote}>
                  <Ionicons name="musical-notes" size={22} color="#fff" />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      {/* Background */}
      <View style={styles.background}>
        <LinearGradient
          colors={['#0e0e1f', '#07070f', '#0a0a18']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.bgGradient}
        />
        <LinearGradient
          colors={['rgba(237,71,135,0.18)', 'transparent']}
          start={{ x: 0.9, y: 0.05 }}
          end={{ x: 0.9, y: 0.45 }}
          style={styles.bgGradient}
        />
        <LinearGradient
          colors={['rgba(104,101,241,0.15)', 'transparent']}
          start={{ x: 0.1, y: 0.8 }}
          end={{ x: 0.1, y: 0.45 }}
          style={styles.bgGradient}
        />
        <View style={styles.grid} />
      </View>

      {/* Status Bar */}
      <View style={styles.statusBar}>
        <Text style={styles.statusTime}>9:41</Text>
        <View style={styles.statusIcons}>
          <View style={{ width: 16, height: 12, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 1 }} />
          <View style={{ width: 16, height: 12, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 1 }} />
          <View style={{ width: 26, height: 13, backgroundColor: 'rgba(255,255,255,0.35)', borderRadius: 3 }} />
        </View>
      </View>

      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Décou</Text>
            <Text style={styles.headerTitleGradient}>vrir</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.headerBtn}>
              <Ionicons name="list" size={16} color="rgba(255,255,255,0.6)" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerBtn}>
              <Ionicons name="notifications-outline" size={16} color="rgba(255,255,255,0.6)" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBarContainer}>
          <View style={[styles.searchBar, searchQuery.length > 0 && styles.searchBarFocused]}>
            <Ionicons name="search" size={17} color="rgba(255,255,255,0.35)" />
            <TextInput
              style={styles.searchInput}
              placeholder="Titres, artistes, vidéos…"
              placeholderTextColor="rgba(255,255,255,0.3)"
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
              autoCorrect={false}
              autoCapitalize="none"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={17} color="rgba(255,255,255,0.35)" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Main Content */}
        {isSearching ? renderSearchResults() : renderBrowseContent()}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#05050e',
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  bgGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  grid: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: 'linear-gradient(rgba(255,255,255,0.013) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.013) 1px, transparent 1px)',
    backgroundSize: '38px 38px',
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingTop: 14,
    paddingBottom: 0,
  },
  statusTime: {
    fontSize: 14,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
  },
  statusIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.07)',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: -0.6,
  },
  headerTitleGradient: {
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -0.6,
    color: '#ed4787',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  headerBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBarContainer: {
    paddingHorizontal: 24,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 18,
    paddingHorizontal: 18,
    height: 52,
  },
  searchBarFocused: {
    borderColor: 'rgba(237,71,135,0.5)',
    backgroundColor: 'rgba(237,71,135,0.04)',
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: '#fff',
  },

  // Search Type Tabs
  searchTypeContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 10,
    paddingTop: 18,
    paddingBottom: 0,
  },
  searchTypeTab: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    overflow: 'hidden',
  },
  searchTypeTabContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: '100%',
  },
  searchTypeTabActive: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchTypeTabInactive: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
  },
  searchTypeTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.55)',
  },
  searchTypeTabTextActive: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },

  // Genre Tags
  genreTagsContainer: { marginTop: 16 },
  genreTagsScroll: { paddingHorizontal: 24 },
  genreTagsRow: { flexDirection: 'row', gap: 8 },
  genreTag: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  genreTagActive: {
    backgroundColor: 'rgba(237,71,135,0.15)',
    borderColor: 'rgba(237,71,135,0.4)',
  },
  genreTagText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
  },
  genreTagTextActive: {
    color: '#ed4787',
    fontWeight: '600',
  },

  // Sections
  contentSection: { marginTop: 26 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#fff',
    marginLeft: 25,
    marginBottom: 20,
    letterSpacing: -0.3,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9290f7',
  },
  trendingRow: { flexDirection: 'row', paddingHorizontal: 24, gap: 14 },
  trendingCard: { width: 148 },
  trendingVideoCard: { width: 188 },
  trendingImageContainer: {
    width: '100%',
    height: 148,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 10,
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  trendingImage: { width: '100%', height: '100%' },
  trendingImagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  trendingPlayButton: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: SANAA_PINK,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: SANAA_PINK,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 10,
  },
  videoPlayOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoPlayCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(237,71,135,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  trendingTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 3,
  },
  trendingSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.65)',
  },
  videoDurationBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  videoDurationText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '600',
  },

  // Genre Grid
  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    gap: 10,
  },
  genreCard: {
    width: (width - 58) / 2, // 24*2 padding + 10 gap = 58
    height: 72,
    borderRadius: 16,
    overflow: 'hidden',
  },
  genreCardGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  genreCardText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
    zIndex: 1,
    position: 'relative',
    letterSpacing: 0.2,
  },
  genreCardShimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 60%)',
  },
  genreNote: {
    position: 'absolute',
    right: 14,
    bottom: 10,
    opacity: 0.3,
  },

  // Search Results
  resultsScroll: { paddingBottom: 150 },
  searchSection: { paddingHorizontal: 24, marginTop: 22 },
  searchSectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 14,
    letterSpacing: -0.2,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    marginBottom: 4,
  },
  resultImageContainer: {
    width: 52,
    height: 52,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 14,
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  resultImage: { width: '100%', height: '100%' },
  resultImagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultPlayDot: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#ed4787',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultInfo: { flex: 1, minWidth: 0 },
  resultTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  resultSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.38)',
    marginTop: 2,
  },
  resultDuration: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
  },
  resultDurationBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  resultDurationBadgeText: {
    fontSize: 11,
    color: '#fff',
  },
  artistResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    marginBottom: 4,
  },
  artistResultImage: {
    width: 52,
    height: 52,
    borderRadius: 26,
    overflow: 'hidden',
    marginRight: 14,
    borderWidth: 2,
    borderColor: 'rgba(237,71,135,0.3)',
  },
  artistResultImageInner: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  artistResultImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(40,40,48,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  artistBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: 'rgba(104,101,241,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(104,101,241,0.25)',
  },
  artistBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9290f7',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },

  // Empty States
  emptySearchContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 40,
  },
  emptyIconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 22,
  },
  emptySearchTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
  },
  emptySearchSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.35)',
    textAlign: 'center',
    lineHeight: 22,
  },
  bottomPadding: { height: 120 },
  searchLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  searchLoadingText: {
    marginTop: 16,
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
  },
  browseScroll: { paddingBottom: 100 },
});
