import React, { useState, useEffect } from 'react';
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
import { artistAPI } from '../services/api';

const FollowedArtistsScreen = ({ navigation }) => {
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFollowedArtists();
  }, []);

  const loadFollowedArtists = async () => {
    try {
      const response = await artistAPI.getFollowed();
      if (response.success && response.data) {
        setArtists(response.data);
      }
    } catch (error) {
      console.error('Error loading followed artists:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleArtistPress = (artist) => {
    // Navigate to artist detail - could be added later
    console.log('Artist pressed:', artist);
  };

  const renderArtist = ({ item, index }) => (
    <TouchableOpacity
      style={styles.artistItem}
      onPress={() => handleArtistPress(item)}
    >
      <View style={styles.artistImageContainer}>
        {item.avatar_url ? (
          <Image
            source={{ uri: item.avatar_url }}
            style={styles.artistImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.artistImagePlaceholder}>
            <Ionicons name="person" size={24} color={colors.text.secondary} />
          </View>
        )}
      </View>

      <View style={styles.artistInfo}>
        <Text style={styles.artistName} numberOfLines={1}>
          {item.stage_name || 'Unknown Artist'}
        </Text>
        {item.bio && (
          <Text style={styles.artistBio} numberOfLines={1}>
            {item.bio}
          </Text>
        )}
      </View>

      <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
    </TouchableOpacity>
  );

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
          <Text style={styles.headerTitle}>Artists</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Stats */}
        <View style={styles.stats}>
          <Text style={styles.artistCount}>
            {artists.length === 1 ? '1 artiste suivi' : `${artists.length} artistes suivis`}
          </Text>
        </View>

        {/* List */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        ) : artists.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color={colors.text.secondary} />
            <Text style={styles.emptyText}>No artists followed yet</Text>
            <Text style={styles.emptySubtext}>
              Artists you follow will appear here
            </Text>
          </View>
        ) : (
          <FlatList
            data={artists}
            renderItem={renderArtist}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.artistList}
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.tertiary,
  },
  artistCount: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.primary,
  },
  artistList: {
    paddingBottom: 100,
  },
  artistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  artistImageContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: 'hidden',
    marginRight: 14,
  },
  artistImage: {
    width: '100%',
    height: '100%',
  },
  artistImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  artistInfo: {
    flex: 1,
    marginRight: 10,
  },
  artistName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  artistBio: {
    fontSize: 13,
    color: colors.text.secondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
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

export default FollowedArtistsScreen;