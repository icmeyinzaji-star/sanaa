import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Image,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../styles/sharedStyles';
import { chartAPI, audioAPI, videoAPI } from '../services/api';
import { useMusicPlayer } from '../contexts/AuthContext';

const CHARTS_TABS = {
  AUDIO: 'audio',
  VIDEO: 'video',
  ARTISTS: 'artists',
};

const ChartItem = ({ item, index, onPress, type }) => (
  <TouchableOpacity style={styles.chartItem} onPress={() => onPress(item)} activeOpacity={0.8}>
    <View style={styles.chartRank}>
      <Text style={styles.chartRankText}>#{index + 1}</Text>
    </View>
    <View style={styles.chartImageContainer}>
      {item.image_url || item.cover_art_url ? (
        <Image
          source={{ uri: item.image_url || item.cover_art_url }}
          style={styles.chartImage}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.chartImagePlaceholder}>
          <Ionicons name="musical-notes" size={24} color={colors.secondary} />
        </View>
      )}
    </View>
    <View style={styles.chartInfo}>
      <Text style={styles.chartTitle} numberOfLines={2}>{item.title || item.name}</Text>
      <Text style={styles.chartArtist} numberOfLines={1}>
        {item.artist_name || item.artist?.name || 'Various Artists'}
      </Text>
      {item.play_count && (
        <Text style={styles.chartPlays}>{item.play_count.toLocaleString()} plays</Text>
      )}
    </View>
    <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
  </TouchableOpacity>
);

const ArtistItem = ({ item, index, onPress }) => (
  <TouchableOpacity style={styles.artistItem} onPress={() => onPress(item)} activeOpacity={0.8}>
    <View style={styles.artistRank}>
      <Text style={styles.artistRankText}>{index + 1}</Text>
    </View>
    <View style={styles.artistImageContainer}>
      {item.image_url ? (
        <Image source={{ uri: item.image_url }} style={styles.artistImage} resizeMode="cover" />
      ) : (
        <View style={styles.artistImagePlaceholder}>
          <Ionicons name="person" size={24} color={colors.text.secondary} />
        </View>
      )}
    </View>
    <View style={styles.artistInfo}>
      <Text style={styles.artistName} numberOfLines={1}>{item.name}</Text>
      <Text style={styles.artistFollowers}>
        {item.followers_count?.toLocaleString() || '0'} followers
      </Text>
    </View>
  </TouchableOpacity>
);

export default function ChartsScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState(CHARTS_TABS.AUDIO);
  const [charts, setCharts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { playTrack, openPlayerModal } = useMusicPlayer();

  const fetchCharts = useCallback(async () => {
    try {
      setLoading(true);
      let response;

      switch (activeTab) {
        case CHARTS_TABS.AUDIO:
          response = await chartAPI.getAudioCharts({ limit: 20 });
          break;
        case CHARTS_TABS.VIDEO:
          response = await chartAPI.getVideoCharts({ limit: 20 });
          break;
        case CHARTS_TABS.ARTISTS:
          response = await chartAPI.getTopArtists({ limit: 20 });
          break;
        default:
          response = await chartAPI.getAudioCharts({ limit: 20 });
      }

      if (response.success) {
        setCharts(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching charts:', error);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchCharts();
  }, [fetchCharts]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchCharts();
    setRefreshing(false);
  }, [fetchCharts]);

  const handleChartItemPress = (item) => {
    if (activeTab === CHARTS_TABS.ARTISTS) {
      navigation.navigate('ArtistProfile', { artistId: item.id });
    } else if (activeTab === CHARTS_TABS.VIDEO) {
      navigation.navigate('Watch', { videoId: item.id });
    } else {
      playTrack(item, charts);
      openPlayerModal();
    }
  };

  const renderTab = (tab, label) => (
    <TouchableOpacity
      style={[styles.chartTab, activeTab === tab && styles.chartTabActive]}
      onPress={() => setActiveTab(tab)}
    >
      <Text style={[styles.chartTabLabel, activeTab === tab && styles.chartTabLabelActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  const renderItem = ({ item, index }) => {
    if (activeTab === CHARTS_TABS.ARTISTS) {
      return <ArtistItem item={item} index={index} onPress={handleChartItemPress} />;
    }
    return <ChartItem item={item} index={index} onPress={handleChartItemPress} type={activeTab} />;
  };

  return (
    <LinearGradient colors={[colors.background.primary, colors.background.secondary]} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.screenTitle}>Top Charts</Text>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="filter-outline" size={20} color={colors.text.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.tabsContainer}>
          {renderTab(CHARTS_TABS.AUDIO, 'Music')}
          {renderTab(CHARTS_TABS.VIDEO, 'Videos')}
          {renderTab(CHARTS_TABS.ARTISTS, 'Artists')}
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading charts...</Text>
          </View>
        ) : (
          <FlatList
            data={charts}
            renderItem={renderItem}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            contentContainerStyle={styles.chartList}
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
                <Ionicons name="stats-chart" size={64} color={colors.text.secondary} />
                <Text style={styles.emptyStateText}>No data available</Text>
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
  header: {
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
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 16,
    gap: 8,
  },
  chartTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.background.tertiary,
  },
  chartTabActive: {
    backgroundColor: colors.primary,
  },
  chartTabLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.secondary,
  },
  chartTabLabelActive: {
    color: colors.text.primary,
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
  chartList: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  chartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: colors.background.elevated,
    borderRadius: 12,
    marginBottom: 8,
  },
  chartRank: {
    width: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartRankText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  chartImageContainer: {
    marginRight: 12,
  },
  chartImage: {
    width: 56,
    height: 56,
    borderRadius: 8,
  },
  chartImagePlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 8,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartInfo: {
    flex: 1,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  chartArtist: {
    fontSize: 13,
    color: colors.text.secondary,
  },
  chartPlays: {
    fontSize: 11,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  artistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: colors.background.elevated,
    borderRadius: 12,
    marginBottom: 8,
  },
  artistRank: {
    width: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  artistRankText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  artistImageContainer: {
    marginRight: 12,
  },
  artistImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  artistImagePlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  artistInfo: {
    flex: 1,
  },
  artistName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text.primary,
  },
  artistFollowers: {
    fontSize: 13,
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
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.secondary,
    marginTop: 16,
  },
};