import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Alert,
  RefreshControl,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, formatNumber } from '../styles/sharedStyles';
import { AudioCard } from '../components/Cards';
import { useMusicPlayer } from '../contexts/AuthContext';

const DOWNLOADED_KEY = '@sanaa_downloads';
const DOWNLOAD_SETTINGS_KEY = '@sanaa_download_settings';

const DownloadItem = ({ track, onPlay, onDelete }) => (
  <View style={styles.downloadItem}>
    <View style={styles.downloadItemInfo}>
      <Text style={styles.downloadItemTitle} numberOfLines={1}>{track.title}</Text>
      <Text style={styles.downloadItemArtist} numberOfLines={1}>{track.artist_name}</Text>
      <Text style={styles.downloadItemMeta}>
        {track.file_size ? formatFileSize(track.file_size) : 'Downloaded'} • {formatDownloadDate(track.downloaded_at)}
      </Text>
    </View>
    <View style={styles.downloadItemActions}>
      <TouchableOpacity onPress={() => onPlay(track)} style={styles.downloadActionButton}>
        <Ionicons name="play" size={20} color={colors.primary} />
      </TouchableOpacity>
      <TouchableOpacity onPress={() => onDelete(track)} style={styles.downloadActionButton}>
        <Ionicons name="trash-outline" size={20} color={colors.error} />
      </TouchableOpacity>
    </View>
  </View>
);

const formatFileSize = (bytes) => {
  if (!bytes) return 'Unknown';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
};

const formatDownloadDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString();
};

export default function DownloadsScreen({ navigation }) {
  const { playTrack, openPlayerModal, currentTrack } = useMusicPlayer();
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [settings, setSettings] = useState({
    wifiOnly: true,
    autoDownload: false,
    quality: 'normal',
  });

  const loadDownloads = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(DOWNLOADED_KEY);
      if (stored) {
        setDownloads(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading downloads:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSettings = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(DOWNLOAD_SETTINGS_KEY);
      if (stored) {
        setSettings(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  }, []);

  useEffect(() => {
    loadDownloads();
    loadSettings();
  }, [loadDownloads, loadSettings]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadDownloads();
    setRefreshing(false);
  }, [loadDownloads]);

  const handlePlayDownload = (track) => {
    const trackWithLocalPath = { ...track, local_path: track.local_path || track.file_url };
    if (currentTrack?.id === track.id) {
      openPlayerModal();
    } else {
      playTrack(trackWithLocalPath);
      openPlayerModal();
    }
  };

  const handleDeleteDownload = (track) => {
    Alert.alert(
      'Delete Download',
      `Are you sure you want to delete "${track.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const newDownloads = downloads.filter(d => d.id !== track.id);
              await AsyncStorage.setItem(DOWNLOADED_KEY, JSON.stringify(newDownloads));
              setDownloads(newDownloads);
            } catch (error) {
              console.error('Error deleting download:', error);
            }
          },
        },
      ]
    );
  };

  const toggleWifiOnly = async (value) => {
    const newSettings = { ...settings, wifiOnly: value };
    setSettings(newSettings);
    await AsyncStorage.setItem(DOWNLOAD_SETTINGS_KEY, JSON.stringify(newSettings));
  };

  const toggleAutoDownload = async (value) => {
    const newSettings = { ...settings, autoDownload: value };
    setSettings(newSettings);
    await AsyncStorage.setItem(DOWNLOAD_SETTINGS_KEY, JSON.stringify(newSettings));
  };

  const totalSize = downloads.reduce((acc, track) => acc + (track.file_size || 0), 0);

  return (
    <LinearGradient colors={[colors.background.primary, colors.background.secondary]} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.downloadsHeader}>
          <Text style={styles.screenTitle}>Downloads</Text>
          <View style={styles.storageInfo}>
            <Ionicons name="folder" size={16} color={colors.text.secondary} />
            <Text style={styles.storageText}>{formatFileSize(totalSize)} used</Text>
          </View>
        </View>

        <View style={styles.downloadSettingsCard}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="wifi" size={20} color={colors.primary} />
              <Text style={styles.settingLabel}>Download over Wi-Fi only</Text>
            </View>
            <Switch
              value={settings.wifiOnly}
              onValueChange={toggleWifiOnly}
              trackColor={{ false: colors.background.tertiary, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="download-outline" size={20} color={colors.primary} />
              <Text style={styles.settingLabel}>Auto-download episodes</Text>
            </View>
            <Switch
              value={settings.autoDownload}
              onValueChange={toggleAutoDownload}
              trackColor={{ false: colors.background.tertiary, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading downloads...</Text>
          </View>
        ) : (
          <FlatList
            data={downloads}
            renderItem={({ item }) => (
              <DownloadItem
                track={item}
                onPlay={handlePlayDownload}
                onDelete={handleDeleteDownload}
              />
            )}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            contentContainerStyle={styles.downloadsList}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={colors.primary}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons name="download-outline" size={64} color={colors.text.secondary} />
                <Text style={styles.emptyStateText}>No downloads yet</Text>
                <Text style={styles.emptyStateSubtext}>
                  Download music to listen offline
                </Text>
              </View>
            }
          />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = {
  container: { flex: 1 },
  safeArea: { flex: 1 },
  downloadsHeader: {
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
  storageInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.tertiary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  storageText: {
    fontSize: 12,
    color: colors.text.secondary,
    marginLeft: 6,
  },
  downloadSettingsCard: {
    marginHorizontal: 24,
    marginBottom: 16,
    backgroundColor: colors.background.elevated,
    borderRadius: 16,
    padding: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.tertiary,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 14,
    color: colors.text.primary,
    marginLeft: 12,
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
  downloadsList: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  downloadItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.tertiary,
  },
  downloadItemInfo: {
    flex: 1,
  },
  downloadItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
  },
  downloadItemArtist: {
    fontSize: 14,
    color: colors.text.secondary,
    marginTop: 2,
  },
  downloadItemMeta: {
    fontSize: 12,
    color: colors.text.tertiary,
    marginTop: 4,
  },
  downloadItemActions: {
    flexDirection: 'row',
    gap: 8,
  },
  downloadActionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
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
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  error: '#ef4444',
};