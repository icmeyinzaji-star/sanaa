import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../styles/sharedStyles';
import { useMusicPlayer } from '../contexts/AuthContext';

const LikedSongsScreen = ({ navigation }) => {
  const { favorites, playTrack, isPlaying, currentTrack, openPlayerModal } = useMusicPlayer();

  const handlePlayAll = () => {
    if (favorites.length > 0) {
      if (currentTrack?.id === favorites[0].id) {
        openPlayerModal();
      } else {
        playTrack(favorites[0], favorites);
      }
    }
  };

  const handleTrackPress = (track, index) => {
    if (currentTrack?.id === track.id) {
      openPlayerModal();
    } else {
      playTrack(track, favorites);
    }
  };

  const renderTrack = ({ item, index }) => {
    const isCurrentTrack = currentTrack?.id === item.id;
    const isCurrentlyPlaying = isCurrentTrack && isPlaying;

    return (
      <TouchableOpacity
        style={styles.trackItem}
        onPress={() => handleTrackPress(item, index)}
      >
        <View style={styles.trackImageContainer}>
          {item.thumbnail_url || item.cover_art_url ? (
            <Image
              source={{ uri: item.thumbnail_url || item.cover_art_url }}
              style={styles.trackImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.trackImagePlaceholder}>
              <Ionicons name="musical-notes" size={20} color={colors.secondary} />
            </View>
          )}
          {isCurrentlyPlaying && (
            <View style={styles.playingOverlay}>
              <Ionicons name="volume-high" size={16} color="#fff" />
            </View>
          )}
        </View>

        <View style={styles.trackInfo}>
          <Text style={[styles.trackTitle, isCurrentTrack && styles.currentTrackTitle]} numberOfLines={1}>
            {item.title || 'Unknown Track'}
          </Text>
          <Text style={styles.trackArtist} numberOfLines={1}>
            {item.artist_name || 'Unknown Artist'}
          </Text>
        </View>

        <Ionicons name="heart" size={18} color={colors.primary} />
      </TouchableOpacity>
    );
  };

  return (
    <LinearGradient colors={[colors.background.primary, colors.background.secondary]} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-down" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Liked Songs</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Stats */}
        <View style={styles.stats}>
          <Text style={styles.trackCount}>
            {favorites.length === 1 ? '1 titre aimé' : `${favorites.length} titres aimés`}
          </Text>
          {favorites.length > 0 && (
            <TouchableOpacity style={styles.playAllButton} onPress={handlePlayAll}>
              <Ionicons name="play" size={20} color="#000" />
              <Text style={styles.playAllText}>Play All</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* List */}
        {favorites.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="heart-outline" size={64} color={colors.text.secondary} />
            <Text style={styles.emptyText}>No liked songs yet</Text>
            <Text style={styles.emptySubtext}>
              Songs you like will appear here
            </Text>
          </View>
        ) : (
          <FlatList
            data={favorites}
            renderItem={renderTrack}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.trackList}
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
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
  },
  headerSpacer: {
    width: 40,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.tertiary,
  },
  trackCount: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.primary,
  },
  playAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  playAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  trackList: {
    paddingBottom: 100,
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  trackImageContainer: {
    width: 50,
    height: 50,
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 12,
    position: 'relative',
  },
  trackImage: {
    width: '100%',
    height: '100%',
  },
  trackImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  trackInfo: {
    flex: 1,
    marginRight: 10,
  },
  trackTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.primary,
    marginBottom: 2,
  },
  currentTrackTitle: {
    color: colors.primary,
  },
  trackArtist: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});

export default LikedSongsScreen;