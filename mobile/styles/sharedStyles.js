import { StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

// Sanaa App Color Palette - From Web App
export const colors = {
  // Brand Colors - Exact from web
  primary: '#ed4787',      // Pink/Red for tabs
  primaryLight: '#ff6b7a', // Lighter pink
  primaryDark: '#dc3545',   // Darker pink
  
  secondary: '#6865f1',    // Purple for Listen
  secondaryLight: '#8b85f5', // Lighter purple
  secondaryDark: '#5148d9',  // Darker purple
  
  // Accent
  accent: '#6865f1',      // Same as secondary
  accentLight: '#8b85f5',

  // Dark theme - Updated to #080814 for premium look
  background: {
    primary: '#080814',     // darkest - premium dark
    secondary: '#111827',  // dark-900
    tertiary: '#1f2937', // dark-800
    elevated: '#374151',   // dark-700
    card: '#111827',      // dark-900
    surface: '#1e2937',   // dark-800
  },
  
  // Text colors
  text: {
    primary: '#ffffff',
    secondary: '#94a3b8',   // dark-400
    tertiary: '#6b7280',   // dark-500
    muted: '#4b5563',    // dark-600
    accent: '#c026d4',
    inverse: '#000000',
  },
  
  // UI elements
  border: {
    light: 'rgba(255,255,255,0.1)',
    medium: 'rgba(255,255,255,0.2)',
    heavy: 'rgba(255,255,255,0.3)',
  },
  
  // Status colors
  success: '#16a34a',  // green-600
  warning: '#ca8a04', // yellow-600
  error: '#dc2626',    // red-600 (keep red for errors)
  info: '#2563eb',     // blue-600
  
// Overlay
  overlay: {
    light: 'rgba(0,0,0,0.5)',
    medium: 'rgba(0,0,0,0.7)',
    heavy: 'rgba(0,0,0,0.9)',
  },
  
  // Card
  card: '#111827',
  cardHover: '#1f2937',
};

// Theme utilities
export const theme = {
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    xxl: 24,
    full: 9999,
  },
  typography: {
    sizes: {
      xs: 10,
      sm: 12,
      md: 14,
      lg: 16,
      xl: 18,
      xxl: 24,
      xxxl: 32,
    },
    weights: {
      regular: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
      extrabold: '800',
    },
  },
  shadows: {
    small: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.30,
      shadowRadius: 4.65,
      elevation: 4,
    },
    large: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.44,
      shadowRadius: 10.32,
      elevation: 8,
    },
    glow: (color = colors.primary) => ({
      shadowColor: color,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.5,
      shadowRadius: 12,
      elevation: 8,
    }),
  },
};

// Animation presets
export const animations = {
  spring: {
    damping: 15,
    stiffness: 150,
  },
  timing: {
    fast: 150,
    normal: 300,
    slow: 500,
  },
};

// Helper to create gradient colors
export const gradients = {
  primary: [colors.primary, colors.secondary],
  premium: ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b'],
  spotify: ['#1DB954', '#169c46'],
  sunset: ['#ff6b35', '#f7931e', '#ffd700'],
  ocean: ['#667eea', '#764ba2'],
  midnight: ['#0f0c29', '#302b63', '#24243e'],
};

// Format helpers
export const formatNumber = (num) => {
  if (!num) return '0';
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
};

export const formatDuration = (seconds) => {
  if (!seconds || isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const formatTimeAgo = (dateString) => {
  if (!dateString) return '';
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
};

export const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: colors.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '600',
    color: colors.text.primary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  searchButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoriesContainer: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.background.tertiary,
    marginRight: 12,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.secondary,
    marginLeft: 8,
  },
  categoryTextActive: {
    color: colors.text.primary,
  },
  videosGrid: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  videoCard: {
    flex: 1,
    margin: 8,
    backgroundColor: colors.card,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: colors.background.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  thumbnailContainer: {
    position: 'relative',
  },
  thumbnail: {
    width: '100%',
    height: 120,
    backgroundColor: colors.background.tertiary,
  },
  playOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -20 }, { translateY: -20 }],
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: {
    color: colors.text.primary,
    fontSize: 12,
    fontWeight: '500',
  },
  videoInfo: {
    padding: 12,
  },
  videoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
  },
  videoMeta: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  searchHeader: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.tertiary,
    borderRadius: 24,
    paddingHorizontal: 16,
    height: 48,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    color: colors.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  searchResults: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.tertiary,
  },
  resultThumbnail: {
    marginRight: 16,
  },
  videoThumbnail: {
    width: 80,
    height: 45,
    backgroundColor: colors.background.tertiary,
    borderRadius: 8,
  },
  audioThumbnail: {
    width: 80,
    height: 45,
    backgroundColor: colors.background.tertiary,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultInfo: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
  },
  resultMeta: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  noResults: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  noResultsText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  noResultsSubtext: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  recentSearches: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  recentTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 16,
  },
  recentSearchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.tertiary,
  },
  recentSearchText: {
    fontSize: 16,
    color: colors.text.secondary,
    marginLeft: 12,
  },
  searching: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchingText: {
    fontSize: 16,
    color: colors.text.primary,
    fontWeight: '500',
  },
  genresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  genreChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.background.tertiary,
    marginRight: 8,
    marginBottom: 8,
  },
  genreChipActive: {
    backgroundColor: colors.primary,
  },
  genreText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.secondary,
    marginLeft: 8,
  },
  genreTextActive: {
    color: colors.text.primary,
  },
  tracksList: {
    paddingHorizontal: 24,
    paddingBottom: 120,
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.tertiary,
  },
  trackThumbnail: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  trackInfo: {
    flex: 1,
  },
  trackTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  trackArtist: {
    fontSize: 14,
    color: colors.secondary,
    marginBottom: 2,
  },
  trackMeta: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniPlayer: {
    position: 'absolute',
    bottom: 80,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    shadowColor: colors.background.primary,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  miniPlayerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniPlayerText: {
    flex: 1,
    marginLeft: 12,
  },
  miniPlayerTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  miniPlayerArtist: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  miniPlayerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  profileName: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 16,
    color: colors.text.secondary,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  menuContainer: {
    paddingHorizontal: 24,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.tertiary,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text.primary,
  },
  logoutContainer: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 100,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    backgroundColor: colors.background.tertiary,
    borderRadius: 12,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#ef4444',
    marginLeft: 8,
  },
  videoPlayerContainer: {
    position: 'relative',
    width: width,
    height: width * 0.56, // 16:9 aspect ratio
  },
  videoPlayer: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButtonLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoControls: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    flexDirection: 'row',
    gap: 8,
  },
  controlButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoInfoContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  videoHeader: {
    paddingVertical: 16,
  },
  videoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 8,
    lineHeight: 24,
  },
  videoStats: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.tertiary,
  },
  actionButton: {
    alignItems: 'center',
    paddingVertical: 8,
    minWidth: 60,
  },
  actionText: {
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: 4,
  },
  channelInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.tertiary,
  },
  channelAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  channelDetails: {
    flex: 1,
  },
  channelName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
  },
  channelSubs: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  subscribeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.background.tertiary,
    borderRadius: 20,
  },
  subscribeButtonActive: {
    backgroundColor: colors.primary,
  },
  subscribeText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.primary,
  },
  subscribeTextActive: {
    color: colors.text.primary,
  },
  descriptionContainer: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.tertiary,
  },
  description: {
    fontSize: 14,
    color: colors.text.primary,
    lineHeight: 20,
  },
  commentsSection: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.tertiary,
  },
  commentsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 16,
  },
  commentItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  commentContent: {
    flex: 1,
  },
  commentAuthor: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
  },
  commentText: {
    fontSize: 14,
    color: colors.text.primary,
    marginBottom: 8,
  },
  commentActions: {
    flexDirection: 'row',
  },
  relatedVideos: {
    paddingVertical: 16,
  },
  relatedTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 16,
  },
  relatedVideoItem: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  relatedThumbnail: {
    position: 'relative',
    marginRight: 12,
  },
  relatedVideoThumbnail: {
    width: 120,
    height: 68,
    backgroundColor: colors.background.tertiary,
    borderRadius: 8,
  },
  relatedDurationBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  relatedDurationText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '500',
  },
  relatedInfo: {
    flex: 1,
  },
  relatedTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.primary,
    marginBottom: 4,
  },
  relatedMeta: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  audioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.tertiary,
  },
  audioThumbnail: {
    position: 'relative',
    marginRight: 16,
  },
  audioImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  audioPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  audioPlayOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -10 }, { translateY: -10 }],
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  audioInfo: {
    flex: 1,
    marginRight: 8,
  },
  audioTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  audioArtist: {
    fontSize: 14,
    color: colors.secondary,
    marginBottom: 2,
  },
  audioMeta: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  favoriteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  audioTitlePlaying: {
    color: '#1DB954', // Couleur Spotify pour la piste en cours
  },
  audioArtistPlaying: {
    color: '#1DB954',
  },
  nowPlayingIndicator: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    right: 4,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
  },
  nowPlayingBar: {
    width: 3,
    height: 12,
    backgroundColor: '#1DB954',
    borderRadius: 2,
    marginHorizontal: 1,
  },
  videoImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
  },
  videoPlaceholder: {
    width: '100%',
    height: 120,
    backgroundColor: colors.background.tertiary,
    borderRadius: 8,
  },
  audioPlayerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  audioPlayerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  albumArtContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  albumArt: {
    width: 300,
    height: 300,
    borderRadius: 16,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  trackInfoContainer: {
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  trackTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 8,
  },
  trackArtist: {
    fontSize: 18,
    color: colors.text.secondary,
  },
  durationContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  durationText: {
    fontSize: 16,
    color: colors.text.secondary,
  },
  playButtonText: {
    fontSize: 10,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: 4,
  },
  // Premium Audio Player Styles - Professional "Wow" Design
  premiumHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  headerSubtitle: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 2,
  },
  albumArtPremiumContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    position: 'relative',
  },
  albumArtGradientBorder: {
    width: 300,
    height: 300,
    borderRadius: 150,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  albumArtBorder: {
    width: 300,
    height: 300,
    borderRadius: 150,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  albumArtInner: {
    width: '100%',
    height: '100%',
    borderRadius: 143,
    backgroundColor: 'rgba(40,40,60,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  albumArt: {
    width: 284,
    height: 284,
    borderRadius: 142,
    backgroundColor: colors.background.tertiary,
  },
  soundWaves: {
    position: 'absolute',
    bottom: -10,
    left: '50%',
    marginLeft: -60,
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 30,
  },
  wave: {
    width: 4,
    marginHorizontal: 2,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  trackInfoPremium: {
    alignItems: 'center',
    paddingHorizontal: 30,
    marginTop: 10,
  },
  trackTitlePremium: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
    textAlign: 'center',
    letterSpacing: 0.3,
    marginBottom: 8,
  },
  trackArtistPremium: {
    fontSize: 17,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
  },
  progressContainerPremium: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 20,
  },
  timeTextPremium: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    fontVariant: ['tabular-nums'],
    minWidth: 40,
  },
  progressBarPremium: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 2,
    marginHorizontal: 12,
    position: 'relative',
  },
  progressBackgroundPremium: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
  },
  progressFillPremium: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  progressThumbPremium: {
    position: 'absolute',
    top: -4,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ffffff',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 4,
  },
  controlsPremium: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginTop: 24,
    gap: 24,
  },
  controlPremium: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlActive: {
    backgroundColor: 'rgba(99,102,241,0.2)',
  },
  playButtonPremium: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  playButtonGradient: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  repeatOneIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  repeatOneText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#ffffff',
  },
  volumeControlContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 24,
    gap: 12,
  },
  volumeSliderContainer: {
    flex: 1,
    height: 44,
    justifyContent: 'center',
  },
  volumeSliderBackground: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 2,
    position: 'relative',
  },
  volumeSliderFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderRadius: 2,
  },
  volumeSliderThumb: {
    position: 'absolute',
    top: -5,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#ffffff',
  },
volumeText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    minWidth: 35,
    textAlign: 'right',
  },
  // Premium Audio Player - Professional Design
  premiumHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  headerSubtitle: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 2,
  },
  albumArtPremiumContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    position: 'relative',
  },
  albumArtGradientBorder: {
    width: 300,
    height: 300,
    borderRadius: 150,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  albumArtBorder: {
    width: 300,
    height: 300,
    borderRadius: 150,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  albumArtInner: {
    width: '100%',
    height: '100%',
    borderRadius: 143,
    backgroundColor: 'rgba(40,40,60,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  albumArt: {
    width: 284,
    height: 284,
    borderRadius: 142,
    backgroundColor: colors.background.tertiary,
  },
  soundWaves: {
    position: 'absolute',
    bottom: -10,
    left: '50%',
    marginLeft: -60,
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 30,
  },
  wave: {
    width: 4,
    marginHorizontal: 2,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  trackInfoPremium: {
    alignItems: 'center',
    paddingHorizontal: 30,
    marginTop: 10,
  },
  trackTitlePremium: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
    textAlign: 'center',
    letterSpacing: 0.3,
    marginBottom: 8,
  },
  trackArtistPremium: {
    fontSize: 17,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
  },
  progressContainerPremium: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 20,
  },
  timeTextPremium: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    fontVariant: ['tabular-nums'],
    minWidth: 40,
  },
  progressBarPremium: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 2,
    marginHorizontal: 12,
    position: 'relative',
  },
  progressBackgroundPremium: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
  },
  progressFillPremium: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  progressThumbPremium: {
    position: 'absolute',
    top: -4,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ffffff',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 4,
  },
  controlsPremium: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginTop: 24,
    gap: 24,
  },
  controlPremium: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlActive: {
    backgroundColor: 'rgba(99,102,241,0.2)',
  },
  playButtonPremium: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  playButtonGradient: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  repeatOneIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  repeatOneText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#ffffff',
  },
  volumeControlContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 24,
    gap: 12,
  },
  volumeSliderContainer: {
    flex: 1,
    height: 44,
    justifyContent: 'center',
  },
  volumeSliderBackground: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 2,
    position: 'relative',
  },
  volumeSliderFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderRadius: 2,
  },
  volumeSliderThumb: {
    position: 'absolute',
    top: -5,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#ffffff',
  },
  volumeText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    minWidth: 35,
    textAlign: 'right',
  },
  // No lyrics view styles
  noLyricsContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  noLyricsText: {
    fontSize: 22,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 12,
    textAlign: 'center',
  },
  noLyricsSubtext: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.4)',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  noLyricsSearchContainer: {
    marginTop: 30,
    paddingHorizontal: 20,
  },
  noLyricsSearchButton: {
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.4)',
  },
  noLyricsSearchText: {
    color: '#a5b4fc',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
});