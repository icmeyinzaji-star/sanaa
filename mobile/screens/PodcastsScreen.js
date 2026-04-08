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
import { podcastAPI, radioAPI } from '../services/api';
import { useMusicPlayer } from '../contexts/AuthContext';

const TABS = {
  PODCASTS: 'podcasts',
  RADIO: 'radio',
};

const PodcastCard = ({ podcast, onPress }) => (
  <TouchableOpacity style={styles.podcastCard} onPress={onPress} activeOpacity={0.8}>
    <View style={styles.podcastImageContainer}>
      {podcast.image_url ? (
        <Image source={{ uri: podcast.image_url }} style={styles.podcastImage} resizeMode="cover" />
      ) : (
        <View style={styles.podcastImagePlaceholder}>
          <Ionicons name="mic" size={32} color={colors.secondary} />
        </View>
      )}
      {podcast.is_subscribed && (
        <View style={styles.subscribedBadge}>
          <Ionicons name="checkmark" size={12} color="#fff" />
        </View>
      )}
    </View>
    <Text style={styles.podcastTitle} numberOfLines={2}>{podcast.title}</Text>
    <Text style={styles.podcastAuthor} numberOfLines={1}>{podcast.author || podcast.publisher}</Text>
  </TouchableOpacity>
);

const RadioCard = ({ station, onPress }) => (
  <TouchableOpacity style={styles.radioCard} onPress={onPress} activeOpacity={0.8}>
    <View style={styles.radioImageContainer}>
      {station.image_url ? (
        <Image source={{ uri: station.image_url }} style={styles.radioImage} resizeMode="cover" />
      ) : (
        <View style={styles.radioImagePlaceholder}>
          <Ionicons name="radio" size={28} color={colors.primary} />
        </View>
      )}
      <View style={styles.radioPlayOverlay}>
        <Ionicons name="play" size={20} color="#fff" />
      </View>
    </View>
    <Text style={styles.radioTitle} numberOfLines={1}>{station.name}</Text>
    <Text style={styles.radioGenre} numberOfLines={1}>{station.genre || 'Radio'}</Text>
  </TouchableOpacity>
);

export default function PodcastsScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState(TABS.PODCASTS);
  const [podcasts, setPodcasts] = useState([]);
  const [radioStations, setRadioStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [subscribedPodcasts, setSubscribedPodcasts] = useState([]);
  const { playTrack, openPlayerModal } = useMusicPlayer();

  const fetchContent = useCallback(async () => {
    try {
      setLoading(true);
      
      if (activeTab === TABS.PODCASTS) {
        const response = await podcastAPI.getFeatured({ limit: 20 });
        if (response.success) {
          setPodcasts(response.data || []);
        }
        const subscribedResponse = await podcastAPI.getSubscribed();
        if (subscribedResponse.success) {
          setSubscribedPodcasts(subscribedResponse.data || []);
        }
      } else {
        const response = await radioAPI.getFeatured({ limit: 20 });
        if (response.success) {
          setRadioStations(response.data || []);
        }
      }
    } catch (error) {
      console.error('Error fetching content:', error);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchContent();
    setRefreshing(false);
  }, [fetchContent]);

  const handlePodcastPress = (podcast) => {
    navigation.navigate('PodcastDetails', { podcastId: podcast.id });
  };

  const handleRadioPress = async (station) => {
    try {
      const response = await radioAPI.getById(station.id);
      if (response.success && response.data?.stream_url) {
        const radioTrack = {
          id: station.id,
          title: station.name,
          artist_name: station.genre || 'Radio Station',
          image_url: station.image_url,
          local_path: response.data.stream_url,
          duration_seconds: 0,
        };
        playTrack(radioTrack);
        openPlayerModal();
      }
    } catch (error) {
      console.error('Error playing radio:', error);
    }
  };

  const handleSubscribe = async (podcast) => {
    try {
      if (podcast.is_subscribed) {
        await podcastAPI.unsubscribe(podcast.id);
      } else {
        await podcastAPI.subscribe(podcast.id);
      }
      fetchContent();
    } catch (error) {
      console.error('Error toggling subscription:', error);
    }
  };

  const renderTab = (tab, label, icon) => (
    <TouchableOpacity
      style={[styles.tab, activeTab === tab && styles.tabActive]}
      onPress={() => setActiveTab(tab)}
    >
      <Ionicons
        name={icon}
        size={20}
        color={activeTab === tab ? colors.primary : colors.text.secondary}
      />
      <Text style={[styles.tabLabel, activeTab === tab && styles.tabLabelActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  const renderContent = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      );
    }

    if (activeTab === TABS.PODCASTS) {
      if (subscribedPodcasts.length > 0) {
        return (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Your Subscriptions</Text>
              <FlatList
                data={subscribedPodcasts}
                renderItem={({ item }) => (
                  <PodcastCard podcast={item} onPress={() => handlePodcastPress(item)} />
                )}
                keyExtractor={(item, index) => `${item.id}-${index}`}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}
              />
            </View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Featured Podcasts</Text>
              <FlatList
                data={podcasts}
                renderItem={({ item }) => (
                  <PodcastCard podcast={item} onPress={() => handlePodcastPress(item)} />
                )}
                keyExtractor={(item, index) => `${item.id}-${index}`}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}
              />
            </View>
          </>
        );
      }

      return (
        <FlatList
          data={podcasts}
          renderItem={({ item }) => (
            <PodcastCard podcast={item} onPress={() => handlePodcastPress(item)} />
          )}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          numColumns={3}
          contentContainerStyle={styles.gridList}
          columnWrapperStyle={styles.gridRow}
          showsVerticalScrollIndicator={false}
        />
      );
    }

    return (
      <FlatList
        data={radioStations}
        renderItem={({ item }) => (
          <RadioCard station={item} onPress={() => handleRadioPress(item)} />
        )}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        numColumns={2}
        contentContainerStyle={styles.gridList}
        columnWrapperStyle={styles.gridRowRadio}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  return (
    <LinearGradient colors={[colors.background.primary, colors.background.secondary]} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.screenTitle}>Discover</Text>
        </View>

        <View style={styles.tabsContainer}>
          {renderTab(TABS.PODCASTS, 'Podcasts', 'mic')}
          {renderTab(TABS.RADIO, 'Radio', 'radio')}
        </View>

        <View style={styles.content}>
          {renderContent()}
        </View>

        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={colors.primary}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = {
  container: { flex: 1 },
  safeArea: { flex: 1 },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text.primary,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 16,
    gap: 12,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colors.background.tertiary,
    gap: 8,
  },
  tabActive: {
    backgroundColor: colors.primary,
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.secondary,
  },
  tabLabelActive: {
    color: colors.text.primary,
  },
  content: {
    flex: 1,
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
    paddingHorizontal: 24,
    marginBottom: 12,
  },
  horizontalList: {
    paddingHorizontal: 24,
  },
  gridList: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  gridRow: {
    justifyContent: 'flex-start',
    gap: 12,
  },
  gridRowRadio: {
    justifyContent: 'space-between',
  },
  podcastCard: {
    width: 100,
    marginRight: 12,
    marginBottom: 16,
  },
  podcastImageContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  podcastImage: {
    width: 100,
    height: 100,
    borderRadius: 12,
  },
  podcastImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 12,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subscribedBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  podcastTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  podcastAuthor: {
    fontSize: 11,
    color: colors.text.secondary,
  },
  radioCard: {
    width: '48%',
    marginBottom: 16,
  },
  radioImageContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  radioImage: {
    width: '100%',
    height: 120,
    borderRadius: 12,
  },
  radioImagePlaceholder: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioPlayOverlay: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  radioGenre: {
    fontSize: 12,
    color: colors.text.secondary,
  },
};