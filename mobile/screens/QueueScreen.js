import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../styles/sharedStyles';
import { useMusicPlayer } from '../contexts/AuthContext';

const SANAA_PINK = '#ed4787';
const SANAA_PURPLE = '#6865f1';

const QueueScreen = ({ navigation }) => {
  const {
    queue,
    currentTrack,
    isPlaying,
    playTrack,
    openPlayerModal,
    removeFromQueue,
    toggleFavorite,
    isFavorite,
  } = useMusicPlayer();

  const handleTrackPress = (track, index) => {
    if (currentTrack?.id === track.id) {
      openPlayerModal();
    } else {
      playTrack(track, queue);
    }
  };

  const handleRemoveFromQueue = (trackId) => {
    Alert.alert(
      'Retirer de la file',
      'Êtes-vous sûr de vouloir retirer cette piste de la file d\'attente ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Retirer', onPress: () => removeFromQueue(trackId) },
      ]
    );
  };

  const handleToggleFavorite = (track) => {
    toggleFavorite(track);
  };

  const totalDuration = queue.reduce((acc, track) => acc + (track.duration_seconds || 0), 0);
  const formatTotalDuration = (seconds) => {
    if (!seconds) return '0 min';
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${mins}m` : `${mins} min`;
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderTrack = ({ item, index }) => {
    const isCurrentTrack = currentTrack?.id === item.id;
    const isCurrentlyPlaying = isCurrentTrack && isPlaying;

    return (
      <View style={[styles.trackItem, isCurrentTrack && styles.currentTrackItem]}>
        <TouchableOpacity
          style={styles.trackContent}
          onPress={() => handleTrackPress(item, index)}
          activeOpacity={0.92}
        >
          {/* Track Number / Playing Indicator */}
          <View style={styles.trackNumber}>
            {isCurrentlyPlaying ? (
              <View style={styles.playingIndicator}>
                <View style={[styles.playingBar, { height: 18, backgroundColor: SANAA_PINK }]} />
                <View style={[styles.playingBar, { height: 24, backgroundColor: SANAA_PURPLE }]} />
                <View style={[styles.playingBar, { height: 14, backgroundColor: SANAA_PINK }]} />
              </View>
            ) : (
              <Text style={[
                styles.trackNumberText,
                isCurrentTrack && styles.currentTrackNumber
              ]}>
                {String(index + 1).padStart(2, '0')}
              </Text>
            )}
          </View>

          {/* Track Image */}
          <View style={styles.trackImageWrapper}>
            {isCurrentTrack && <View style={styles.imageGlow} />}
            {item.image_url || item.cover_art_url ? (
              <Image
                source={{ uri: item.image_url || item.cover_art_url }}
                style={styles.trackImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.trackImagePlaceholder}>
                <Ionicons name="musical-notes" size={26} color="rgba(255,255,255,0.45)" />
              </View>
            )}
          </View>

          {/* Track Info */}
          <View style={styles.trackInfo}>
            <Text
              style={[styles.trackTitle, isCurrentTrack && styles.currentTrackTitle]}
              numberOfLines={1}
            >
              {item.title}
            </Text>
            <Text
              style={[styles.trackArtist, isCurrentTrack && styles.currentTrackArtist]}
              numberOfLines={1}
            >
              {item.artist_name || 'Unknown Artist'}
            </Text>
          </View>

          {/* Duration */}
          <Text
            style={[styles.trackDuration, isCurrentTrack && styles.currentTrackDuration]}
          >
            {formatDuration(item.duration_seconds)}
          </Text>
        </TouchableOpacity>

        {/* Actions */}
        <View style={styles.trackActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleToggleFavorite(item)}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons
              name={isFavorite(item.id) ? "heart" : "heart-outline"}
              size={24}
              color={isFavorite(item.id) ? "#1DB954" : "rgba(255,255,255,0.55)"}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleRemoveFromQueue(item.id)}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="remove-circle-outline" size={24} color="rgba(255,255,255,0.55)" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <LinearGradient
      colors={['#05050e', '#0a0a18']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Header inspiré de Claude */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-down" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>File d'attente</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Stats */}
        <View style={styles.queueStats}>
          <View style={styles.statsRow}>
            <Text style={styles.queueCount}>
              {queue.length === 1 ? `1 piste` : `${queue.length} pistes`}
            </Text>
            <Text style={styles.totalDuration}>
              {formatTotalDuration(totalDuration)}
            </Text>
          </View>
          {currentTrack && (
            <Text style={styles.nowPlaying}>
              En lecture
            </Text>
          )}
        </View>

        {/* Liste */}
        {queue.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Ionicons name="musical-notes" size={82} color="rgba(237,71,135,0.25)" />
            </View>
            <Text style={styles.emptyText}>Votre file est vide</Text>
            <Text style={styles.emptySubtext}>
              Ajoutez des pistes depuis votre bibliothèque
            </Text>
          </View>
        ) : (
          <FlatList
            data={queue}
            renderItem={renderTrack}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.queueList}
          />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.09)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -0.6,
  },
  headerSpacer: {
    width: 44,
  },
  queueStats: {
    paddingHorizontal: 24,
    paddingVertical: 18,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  queueCount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  totalDuration: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.65)',
  },
  nowPlaying: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.55)',
    marginTop: 6,
  },
  queueList: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 160,
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.055)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 10,
  },
  currentTrackItem: {
    backgroundColor: 'rgba(237, 71, 135, 0.15)',
    borderColor: 'rgba(237, 71, 135, 0.35)',
  },
  trackContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingLeft: 20,
  },
  trackNumber: {
    width: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackNumberText: {
    fontSize: 16,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.45)',
  },
  currentTrackNumber: {
    color: SANAA_PINK,
  },
  playingIndicator: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
  },
  playingBar: {
    width: 4,
    borderRadius: 3,
  },
  trackImageWrapper: {
    width: 52,
    height: 52,
    borderRadius: 14,
    overflow: 'hidden',
    marginRight: 16,
    position: 'relative',
  },
  imageGlow: {
    position: 'absolute',
    inset: -6,
    backgroundColor: SANAA_PINK,
    opacity: 0.28,
    borderRadius: 20,
  },
  trackImage: {
    width: '100%',
    height: '100%',
  },
  trackImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(30,30,40,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  trackInfo: {
    flex: 1,
    paddingRight: 12,
  },
  trackTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 3,
    letterSpacing: -0.3,
  },
  currentTrackTitle: {
    color: '#fff',
  },
  trackArtist: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.62)',
  },
  currentTrackArtist: {
    color: 'rgba(255,255,255,0.85)',
  },
  trackDuration: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.55)',
    marginRight: 16,
    fontVariant: ['tabular-nums'],
  },
  currentTrackDuration: {
    color: SANAA_PINK,
    fontWeight: '700',
  },
  trackActions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 12,
  },
  actionButton: {
    width: 42,
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(237,71,135,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyText: {
    fontSize: 21,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    lineHeight: 23,
  },
});

export default QueueScreen;