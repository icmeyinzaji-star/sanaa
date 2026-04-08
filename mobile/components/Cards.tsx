import React, { memo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, styles } from '../styles/sharedStyles';
import { useMusicPlayer } from '../contexts/AuthContext';

interface Track {
  id: string;
  title: string;
  artist_name?: string;
  cover_art_url?: string;
  image_url?: string;
  duration_seconds?: number;
  play_count?: number;
}

interface Video {
  id: string;
  title: string;
  thumbnail_url?: string;
  duration_seconds?: number;
  view_count?: number;
  created_at?: string;
}

interface Category {
  id: string;
  name: string;
  icon?: string;
}

interface AudioCardProps {
  track: Track;
  onPress: () => void;
  showPlayButton?: boolean;
}

interface VideoCardProps {
  video: Video;
  onPress: () => void;
  showPlayButton?: boolean;
}

interface CategoryChipProps {
  category: Category;
  isSelected: boolean;
  onPress: () => void;
}

export const AudioCard: React.FC<AudioCardProps> = memo(({
  track,
  onPress,
  showPlayButton = true,
}) => {
  const { currentTrack, isPlaying, toggleFavorite, isFavorite } = useMusicPlayer();
  const isCurrentTrack = currentTrack?.id === track.id;
  const isTrackFavorite = isFavorite(track.id);
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const handleFavoritePress = (e: any) => {
    e.stopPropagation();
    toggleFavorite(track);
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={styles.audioCard}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
      >
        <View style={styles.audioThumbnail}>
          {track.cover_art_url || track.image_url ? (
            <Image
              source={{ uri: track.cover_art_url || track.image_url }}
              style={styles.audioImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.audioPlaceholder}>
              <Ionicons name="musical-notes" size={32} color={colors.secondary} />
            </View>
          )}
          {showPlayButton && (
            <View style={styles.audioPlayOverlay}>
          <Ionicons
            name={(isCurrentTrack && isPlaying ? "pause" : "play") as any}
            size={20}
            color="white"
          />
            </View>
          )}
          {isCurrentTrack && (
            <View style={styles.nowPlayingIndicator}>
              <View style={styles.nowPlayingBar} />
              <View style={styles.nowPlayingBar} />
              <View style={styles.nowPlayingBar} />
            </View>
          )}
        </View>
        <View style={styles.audioInfo}>
          <Text style={[styles.audioTitle, isCurrentTrack && styles.audioTitlePlaying]} numberOfLines={2}>
            {track.title}
          </Text>
          <Text style={[styles.audioArtist, isCurrentTrack && styles.audioArtistPlaying]} numberOfLines={1}>
            {track.artist_name || 'Unknown Artist'}
          </Text>
          <Text style={styles.audioMeta}>
            {`${formatDuration(track.duration_seconds)} • ${track.play_count || 0} plays`}
          </Text>
        </View>
        <TouchableOpacity style={styles.favoriteButton} onPress={handleFavoritePress}>
          <Ionicons
            name={isTrackFavorite ? 'heart' : 'heart-outline'}
            size={18}
            color={isTrackFavorite ? colors.primary : colors.text.secondary}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
});

export const VideoCard: React.FC<VideoCardProps> = memo(({
  video,
  onPress,
  showPlayButton = true,
}) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={styles.videoCard}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
      >
        <View style={styles.thumbnailContainer}>
          {video.thumbnail_url ? (
            <Image source={{ uri: video.thumbnail_url }} style={styles.videoImage} resizeMode="cover" />
          ) : (
            <View style={styles.videoPlaceholder} />
          )}
          {showPlayButton && (
            <View style={styles.playOverlay}>
              <Ionicons name={"play" as any} size={24} color="white" />
            </View>
          )}
          <View style={styles.durationBadge}>
            <Text style={styles.durationText}>{formatDuration(video.duration_seconds)}</Text>
          </View>
        </View>
        <View style={styles.videoInfo}>
          <Text style={styles.videoTitle} numberOfLines={2}>{video.title}</Text>
          <Text style={styles.videoMeta}>
            {`${video.view_count || 0} views • ${formatTimeAgo(video.created_at)}`}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

export const CategoryChip: React.FC<CategoryChipProps> = memo(({
  category,
  isSelected,
  onPress,
}) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[styles.categoryChip, isSelected && styles.categoryChipActive]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.8}
      >
        {category.icon && (
          <Ionicons
            name={category.icon as any}
            size={16}
            color={isSelected ? colors.primary : colors.text.secondary}
          />
        )}
        <Text style={[styles.categoryText, isSelected && styles.categoryTextActive]}>
          {category.name}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
});

// Utility functions
const formatDuration = (seconds?: number): string => {
  if (!seconds) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const formatTimeAgo = (dateString?: string): string => {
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