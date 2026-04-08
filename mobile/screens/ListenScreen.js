import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, styles } from '../styles/sharedStyles';
import { AudioCard, CategoryChip } from '../components/Cards';
import { audioAPI } from '../services/api';
import { useMusicPlayer } from '../contexts/AuthContext';

export default function ListenScreen({ navigation }) {
  const [tracks, setTracks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGenre, setSelectedGenre] = useState('all');

  const { playTrack, openPlayerModal, currentTrack, isPlaying } = useMusicPlayer();

  useEffect(() => {
    fetchGenres();
    fetchTracks();
  }, []);

  const fetchGenres = async () => {
    try {
      // Mock genres for now - could fetch from API
      setGenres([
        { id: 'all', name: 'All', icon: 'musical-notes' },
        { id: 'Soundtrack', name: 'Soundtrack', icon: 'film' },
        { id: 'Jazz', name: 'Jazz', icon: 'cafe' },
        { id: 'Electronic', name: 'Electronic', icon: 'radio' },
        { id: 'Folk', name: 'Folk', icon: 'leaf' },
        { id: 'Hip-Hop', name: 'Hip-Hop', icon: 'mic' },
        { id: 'Classical', name: 'Classical', icon: 'musical-note' },
      ]);
    } catch (error) {
      console.error('Error fetching genres:', error);
    }
  };

  const fetchTracks = async (genre = null) => {
    try {
      setLoading(true);
      let response;

      if (genre && genre !== 'all') {
        response = await audioAPI.getByCategory(genre.toLowerCase());
      } else {
        response = await audioAPI.getAll({ limit: 50 });
      }

      if (response.success && response.data) {
        setTracks(response.data);
      } else {
        throw new Error('Invalid response');
      }
    } catch (error) {
      console.error('Error fetching tracks:', error);
      // Fallback to mock data if API fails
      setTracks([
        {
          id: 1,
          title: 'Epic Soundtrack',
          artist_name: 'Composer One',
          duration_seconds: 272,
          play_count: 2100000,
          cover_art_url: null,
        },
        {
          id: 2,
          title: 'Jazz Vibes',
          artist_name: 'Jazz Master',
          duration_seconds: 315,
          play_count: 890000,
          cover_art_url: null,
        },
        {
          id: 3,
          title: 'Electronic Dreams',
          artist_name: 'Synth Wave',
          duration_seconds: 228,
          play_count: 1500000,
          cover_art_url: null,
        },
        {
          id: 4,
          title: 'Acoustic Melody',
          artist_name: 'Folk Singer',
          duration_seconds: 242,
          play_count: 650000,
          cover_art_url: null,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleGenreSelect = (genreId) => {
    setSelectedGenre(genreId);
    fetchTracks(genreId === 'all' ? null : genreId);
  };

  const togglePlay = (track) => {
    if (currentTrack?.id === track.id) {
      openPlayerModal();
    } else {
      playTrack(track, tracks);
    }
  };

  const handleTrackPress = (track) => {
    if (currentTrack?.id === track.id) {
      openPlayerModal();
    } else {
      playTrack(track, tracks);
      openPlayerModal();
    }
  };

  return (
    <LinearGradient colors={[colors.background.primary, colors.background.secondary]} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.screenTitle}>Listen</Text>
          <TouchableOpacity style={styles.searchButton}>
            <Ionicons name="search" size={20} color={colors.text.primary} />
          </TouchableOpacity>
        </View>

        {/* Genres */}
        <View style={styles.genresContainer}>
          {genres.map(genre => (
            <CategoryChip
              key={genre.id}
              category={genre}
              isSelected={selectedGenre === genre.id}
              onPress={() => handleGenreSelect(genre.id)}
            />
          ))}
        </View>

        {/* Tracks List */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading tracks...</Text>
          </View>
        ) : (
          <FlatList
            data={tracks}
            renderItem={({ item }) => (
              <AudioCard
                track={item}
                onPress={() => handleTrackPress(item)}
                showPlayButton={true}
              />
            )}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            contentContainerStyle={styles.tracksList}
            showsVerticalScrollIndicator={false}
          />
        )}

        {/* Mini Player (when playing) */}
        {currentTrack && (
          <View style={styles.miniPlayer}>
            <View style={styles.miniPlayerInfo}>
              <Ionicons name="musical-notes" size={20} color={colors.secondary} />
              <View style={styles.miniPlayerText}>
                <Text style={styles.miniPlayerTitle} numberOfLines={1}>
                  {currentTrack.title}
                </Text>
                <Text style={styles.miniPlayerArtist} numberOfLines={1}>
                  {currentTrack.artist_name}
                </Text>
              </View>
            </View>
            <View style={styles.miniPlayerControls}>
              <TouchableOpacity>
                <Ionicons name="play-skip-back" size={20} color={colors.text.primary} />
              </TouchableOpacity>
              <TouchableOpacity>
                <Ionicons name="pause" size={24} color={colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity>
                <Ionicons name="play-skip-forward" size={20} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}