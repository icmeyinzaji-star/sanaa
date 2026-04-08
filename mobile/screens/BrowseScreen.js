 import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../styles/sharedStyles';
import { VideoCard, CategoryChip } from '../components/Cards';
import { videoAPI, categoryAPI } from '../services/api';

const SANAA_PINK = '#ee4560';

export default function BrowseScreen({ navigation }) {
  const [videos, setVideos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    fetchCategories();
    fetchVideos();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await categoryAPI.getAll();
      if (response.success && response.data) {
        const formattedCategories = response.data.map(cat => ({
          id: cat.id,
          name: cat.name,
          icon: getCategoryIcon(cat.name),
        }));
        setCategories([{ id: null, name: 'All', icon: 'grid' }, ...formattedCategories]);
      } else {
        throw new Error('Invalid response');
      }
    } catch (error) {
      console.log('Using fallback categories (API unavailable)');
      setCategories([
        { id: null, name: 'All', icon: 'grid' },
        { id: 1, name: 'Music Videos', icon: 'musical-notes' },
        { id: 2, name: 'Documentaries', icon: 'document-text' },
        { id: 3, name: 'Entertainment', icon: 'film' },
        { id: 4, name: 'Education', icon: 'school' },
      ]);
    }
  };

  const fetchVideos = async (categoryId = null) => {
    try {
      setLoading(true);
      let response;
      if (categoryId) {
        response = await videoAPI.getByCategory(categoryId);
      } else {
        response = await videoAPI.getAll({ limit: 50 });
      }
      if (response.success && response.data) {
        setVideos(response.data);
      } else {
        throw new Error('Invalid response');
      }
    } catch (error) {
      console.log('Using fallback videos (API unavailable)');
      setVideos([
        {
          id: 1,
          title: 'Amazing Music Video',
          thumbnail_url: 'https://via.placeholder.com/300x200',
          duration_seconds: 225,
          view_count: 1200000,
          created_at: new Date().toISOString(),
        },
        {
          id: 2,
          title: 'Nature Documentary',
          thumbnail_url: 'https://via.placeholder.com/300x200',
          duration_seconds: 930,
          view_count: 850000,
          created_at: new Date().toISOString(),
        },
        {
          id: 3,
          title: 'Comedy Show',
          thumbnail_url: 'https://via.placeholder.com/300x200',
          duration_seconds: 1320,
          view_count: 2100000,
          created_at: new Date().toISOString(),
        },
        {
          id: 4,
          title: 'Science Explained',
          thumbnail_url: 'https://via.placeholder.com/300x200',
          duration_seconds: 720,
          view_count: 650000,
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchVideos(selectedCategory);
    setRefreshing(false);
  };

  const getCategoryIcon = (categoryName) => {
    const iconMap = {
      'Music': 'musical-notes',
      'Documentary': 'document-text',
      'Entertainment': 'film',
      'Education': 'school',
      'Sports': 'football',
      'News': 'newspaper',
      'Gaming': 'game-controller',
    };
    return iconMap[categoryName] || 'film';
  };

  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
    fetchVideos(categoryId);
  };

  return (
    <LinearGradient
      colors={['#0a0a0f', '#12121a']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Header premium glass */}
        <View style={styles.header}>
          <Text style={styles.screenTitle}>Discover</Text>
          <TouchableOpacity
            style={styles.searchButton}
            onPress={() => navigation.navigate('Search')} // corrigé : mieux que 'Browse'
          >
            <Ionicons name="search" size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Catégories horizontales – glass chips */}
        <View style={styles.categoriesWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}
          >
            {categories.map((category) => (
              <CategoryChip
                key={category.id || 'all'}
                category={category}
                isSelected={selectedCategory === category.id}
                onPress={() => handleCategorySelect(category.id)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Nombre de résultats (touche pro) */}
        {!loading && videos.length > 0 && (
          <View style={styles.resultsCount}>
            <Text style={styles.resultsText}>
              {videos.length} videos found
            </Text>
          </View>
        )}

        {/* Contenu principal */}
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={SANAA_PINK} />
            <Text style={styles.loadingText}>Curating the best content for you...</Text>
          </View>
        ) : (
          <FlatList
            data={videos}
            renderItem={({ item }) => (
              <VideoCard
                video={item}
                onPress={() => navigation.navigate('Watch', { videoId: item.id })}
              />
            )}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            numColumns={2}
            contentContainerStyle={styles.videosGrid}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={SANAA_PINK}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="videocam-off" size={68} color="rgba(255,255,255,0.2)" />
                <Text style={styles.emptyText}>No videos found</Text>
                <Text style={styles.emptySubtext}>Try changing the category or check back later</Text>
              </View>
            }
          />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

 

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
    paddingHorizontal: 20,
    paddingVertical: 18,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: -0.5,
  },
  searchButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoriesWrapper: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    paddingVertical: 12,
  },
  categoriesContainer: {
    paddingHorizontal: 16,
    gap: 10,
  },
  resultsCount: {
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  resultsText: {
    fontSize: 13.5,
    color: 'rgba(255,255,255,0.65)',
    fontWeight: '500',
  },
  videosGrid: {
    paddingHorizontal: 12,
    paddingBottom: 120, // espace pour le MiniPlayer
    paddingTop: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 15,
    color: 'rgba(255,255,255,0.7)',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 80,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginTop: 20,
  },
  emptySubtext: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    marginTop: 8,
  },
});