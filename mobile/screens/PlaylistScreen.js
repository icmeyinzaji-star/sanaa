import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Image,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, theme, formatNumber } from '../styles/sharedStyles';
import { AudioCard } from '../components/Cards';
import { playlistAPI, audioAPI } from '../services/api';
import { useMusicPlayer } from '../contexts/AuthContext';

const PlaylistCard = ({ playlist, onPress }) => (
  <TouchableOpacity style={localStyles.playlistCard} onPress={onPress} activeOpacity={0.8}>
    <View style={localStyles.playlistImageContainer}>
      {playlist.cover_url ? (
        <Image source={{ uri: playlist.cover_url }} style={localStyles.playlistImage} resizeMode="cover" />
      ) : (
        <View style={localStyles.playlistImagePlaceholder}>
          <Ionicons name="musical-notes" size={32} color={colors.secondary} />
        </View>
      )}
      {playlist.is_premium && (
        <View style={localStyles.premiumBadge}>
          <Ionicons name="star" size={12} color="#FFD700" />
        </View>
      )}
    </View>
    <View style={localStyles.playlistInfo}>
      <Text style={localStyles.playlistTitle} numberOfLines={2}>{playlist.name}</Text>
      <Text style={localStyles.playlistMeta}>
        {playlist.track_count || 0} tracks • {formatNumber(playlist.total_plays || 0)} plays
      </Text>
    </View>
  </TouchableOpacity>
);

export default function PlaylistScreen({ navigation, route }) {
  const playlistId = route?.params?.playlistId;
  const { playTrack, openPlayerModal } = useMusicPlayer();
  const [playlists, setPlaylists] = useState([]);
  const [currentPlaylist, setCurrentPlaylist] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPlaylists = async () => {
    try {
      setLoading(true);
      const response = await playlistAPI.getUserPlaylists();
      if (response.success) {
        setPlaylists(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching playlists:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPlaylistDetails = async (id) => {
    try {
      setLoading(true);
      const response = await playlistAPI.getById(id);
      if (response.success) {
        setCurrentPlaylist(response.data);
        setTracks(response.data.tracks || []);
      }
    } catch (error) {
      console.error('Error fetching playlist details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (playlistId) {
      fetchPlaylistDetails(playlistId);
    } else {
      fetchPlaylists();
    }
  }, [playlistId]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    if (playlistId) {
      await fetchPlaylistDetails(playlistId);
    } else {
      await fetchPlaylists();
    }
    setRefreshing(false);
  }, [playlistId]);

  const handleCreatePlaylist = () => {
    Alert.prompt(
      'Create Playlist',
      'Enter a name for your new playlist',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Create',
          onPress: async (name) => {
            if (name?.trim()) {
              try {
                const response = await playlistAPI.create({ name: name.trim() });
                if (response.success) {
                  fetchPlaylists();
                }
              } catch (error) {
                console.error('Error creating playlist:', error);
              }
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const handleTrackPress = (track, index) => {
    playTrack(track, tracks);
    openPlayerModal();
  };

  const renderPlaylistItem = ({ item }) => (
    <PlaylistCard
      playlist={item}
      onPress={() => navigation.navigate('Playlist', { playlistId: item.id })}
    />
  );

  const renderTrackItem = ({ item, index }) => (
    <TouchableOpacity
      style={localStyles.playlistTrackItem}
      onPress={() => handleTrackPress(item, index)}
    >
      <View style={localStyles.trackNumber}>
        <Text style={localStyles.trackNumberText}>{index + 1}</Text>
      </View>
      <View style={localStyles.playlistTrackInfo}>
        <Text style={localStyles.playlistTrackTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={localStyles.playlistTrackArtist} numberOfLines={1}>{item.artist_name}</Text>
      </View>
      <Ionicons name="ellipsis-horizontal" size={20} color={colors.text.secondary} />
    </TouchableOpacity>
  );

  if (playlistId && currentPlaylist) {
    return (
      <LinearGradient colors={[colors.background.primary, colors.background.secondary]} style={localStyles.container}>
        <SafeAreaView style={localStyles.safeArea}>
          <View style={localStyles.playlistHeader}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={localStyles.backButton}>
              <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
            </TouchableOpacity>
            <View style={localStyles.playlistHeaderInfo}>
              <Text style={localStyles.playlistHeaderTitle}>{currentPlaylist.name}</Text>
              <Text style={localStyles.playlistHeaderMeta}>
                {tracks.length} tracks • {formatNumber(currentPlaylist.total_plays || 0)} plays
              </Text>
            </View>
            <TouchableOpacity onPress={() => {
              if (tracks.length > 0) {
                playTrack(tracks[0], tracks);
                openPlayerModal();
              }
            }} style={localStyles.playAllButton}>
              <Ionicons name="play" size={24} color={colors.text.primary} />
            </TouchableOpacity>
          </View>

          <FlatList
            data={tracks}
            renderItem={renderTrackItem}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            contentContainerStyle={localStyles.playlistTracksList}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={colors.primary}
              />
            }
          />
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={[colors.background.primary, colors.background.secondary]} style={localStyles.container}>
      <SafeAreaView style={localStyles.safeArea}>
        <View style={localStyles.playlistScreenHeader}>
          <Text style={localStyles.screenTitle}>Your Playlists</Text>
          <TouchableOpacity onPress={handleCreatePlaylist} style={localStyles.createButton}>
            <Ionicons name="add" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={localStyles.loadingContainer}>
            <Text style={localStyles.loadingText}>Loading playlists...</Text>
          </View>
        ) : (
          <FlatList
            data={playlists}
            renderItem={renderPlaylistItem}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            numColumns={2}
            contentContainerStyle={localStyles.playlistsGrid}
            showsVerticalScrollIndicator={false}
            columnWrapperStyle={localStyles.playlistRow}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={colors.primary}
              />
            }
            ListEmptyComponent={
              <View style={localStyles.emptyState}>
                <Ionicons name="musical-notes-outline" size={64} color={colors.text.secondary} />
                <Text style={localStyles.emptyStateText}>No playlists yet</Text>
                <Text style={localStyles.emptyStateSubtext}>Create your first playlist</Text>
              </View>
            }
          />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const localStyles = {
  container: { flex: 1 },
  safeArea: { flex: 1 },
  playlistScreenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text.primary,
  },
  createButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: colors.text.secondary,
    fontSize: 16,
  },
  playlistsGrid: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  playlistRow: {
    justifyContent: 'space-between',
  },
  playlistCard: {
    width: '48%',
    marginBottom: 16,
  },
  playlistImageContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  playlistImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
  },
  playlistImagePlaceholder: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  premiumBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playlistInfo: {
    paddingHorizontal: 4,
  },
  playlistTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
  },
  playlistMeta: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  playlistHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.tertiary,
  },
  backButton: {
    marginRight: 16,
  },
  playlistHeaderInfo: {
    flex: 1,
  },
  playlistHeaderTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text.primary,
  },
  playlistHeaderMeta: {
    fontSize: 14,
    color: colors.text.secondary,
    marginTop: 4,
  },
  playAllButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playlistTracksList: {
    paddingBottom: 100,
  },
  playlistTrackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.tertiary,
  },
  trackNumber: {
    width: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trackNumberText: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  playlistTrackInfo: {
    flex: 1,
    marginHorizontal: 12,
  },
  playlistTrackTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text.primary,
  },
  playlistTrackArtist: {
    fontSize: 14,
    color: colors.text.secondary,
    marginTop: 2,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyStateText: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text.primary,
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: colors.text.secondary,
    marginTop: 8,
  },
};