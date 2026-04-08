import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, styles } from '../styles/sharedStyles';
import { useMusicPlayer } from '../contexts/AuthContext';

const { width, height } = Dimensions.get('window');

export default function WatchScreen({ route, navigation }) {
  const { videoId } = route.params;
  const { toggleFavorite, isFavorite } = useMusicPlayer();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  // Mock video data
  const video = {
    id: videoId,
    title: 'Amazing Video Content',
    description: 'This is a detailed description of the video content. It covers various topics and provides valuable insights.',
    views: '1.2M',
    likes: '45K',
    duration: '12:34',
    uploadDate: '2 days ago',
    channel: {
      name: 'Content Creator',
      subscribers: '500K',
      avatar: null,
    },
    relatedVideos: [
      { id: 2, title: 'Related Video 1', views: '800K', duration: '8:45' },
      { id: 3, title: 'Related Video 2', views: '600K', duration: '6:30' },
      { id: 4, title: 'Related Video 3', views: '400K', duration: '5:15' },
    ],
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleLike = () => {
    const videoAsTrack = {
      id: videoId,
      title: video.title,
      artist_name: video.channel.name,
      thumbnail_url: video.thumbnail,
    };
    toggleFavorite(videoAsTrack);
  };

  const toggleSubscribe = () => {
    setIsSubscribed(!isSubscribed);
  };

  const isLiked = isFavorite(videoId);

  const RelatedVideoItem = ({ item }) => (
    <TouchableOpacity
      style={styles.relatedVideoItem}
      onPress={() => navigation.replace('Watch', { videoId: item.id })}
    >
      <View style={styles.relatedThumbnail}>
        <View style={styles.relatedVideoThumbnail} />
        <View style={styles.relatedDurationBadge}>
          <Text style={styles.relatedDurationText}>{item.duration}</Text>
        </View>
      </View>
      <View style={styles.relatedInfo}>
        <Text style={styles.relatedTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.relatedMeta}>{item.views} views</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={[colors.background.primary, colors.background.secondary]} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Video Player */}
        <View style={styles.videoPlayerContainer}>
          <View style={styles.videoPlayer}>
            <TouchableOpacity style={styles.playButtonLarge} onPress={togglePlay}>
              <Ionicons
                name={isPlaying ? 'pause' : 'play'}
                size={48}
                color="white"
              />
            </TouchableOpacity>
          </View>
          <View style={styles.videoControls}>
            <TouchableOpacity style={styles.controlButton}>
              <Ionicons name="volume-high" size={20} color="white" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.controlButton}>
              <Ionicons name="settings-outline" size={20} color="white" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.controlButton}>
              <Ionicons name="expand-outline" size={20} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Video Info */}
        <ScrollView style={styles.videoInfoContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.videoHeader}>
            <Text style={styles.videoTitle}>{video.title}</Text>
            <Text style={styles.videoStats}>
              {video.views} views • {video.uploadDate}
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.actionButton} onPress={toggleLike}>
              <Ionicons
                name={isLiked ? 'heart' : 'heart-outline'}
                size={24}
                color={isLiked ? '#ef4444' : colors.text.primary}
              />
              <Text style={[styles.actionText, isLiked && { color: '#ef4444' }]}>
                {video.likes}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="share-outline" size={24} color={colors.text.primary} />
              <Text style={styles.actionText}>Share</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="download-outline" size={24} color={colors.text.primary} />
              <Text style={styles.actionText}>Download</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="list-outline" size={24} color={colors.text.primary} />
              <Text style={styles.actionText}>Save</Text>
            </TouchableOpacity>
          </View>

          {/* Channel Info */}
          <View style={styles.channelInfo}>
            <View style={styles.channelAvatar}>
              <Ionicons name="person" size={24} color={colors.primary} />
            </View>
            <View style={styles.channelDetails}>
              <Text style={styles.channelName}>{video.channel.name}</Text>
              <Text style={styles.channelSubs}>{video.channel.subscribers} subscribers</Text>
            </View>
            <TouchableOpacity
              style={[styles.subscribeButton, isSubscribed && styles.subscribeButtonActive]}
              onPress={toggleSubscribe}
            >
              <Text style={[styles.subscribeText, isSubscribed && styles.subscribeTextActive]}>
                {isSubscribed ? 'Subscribed' : 'Subscribe'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Description */}
          <View style={styles.descriptionContainer}>
            <Text style={styles.description}>{video.description}</Text>
          </View>

          {/* Comments */}
          <View style={styles.commentsSection}>
            <Text style={styles.commentsTitle}>Comments (1.2K)</Text>
            <View style={styles.commentItem}>
              <View style={styles.commentAvatar}>
                <Ionicons name="person" size={16} color={colors.primary} />
              </View>
              <View style={styles.commentContent}>
                <Text style={styles.commentAuthor}>User Name</Text>
                <Text style={styles.commentText}>Great video! Very informative.</Text>
                <View style={styles.commentActions}>
                  <TouchableOpacity>
                    <Ionicons name="heart-outline" size={14} color={colors.text.secondary} />
                  </TouchableOpacity>
                  <TouchableOpacity style={{ marginLeft: 16 }}>
                    <Ionicons name="chatbubble-outline" size={14} color={colors.text.secondary} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>

          {/* Related Videos */}
          <View style={styles.relatedVideos}>
            <Text style={styles.relatedTitle}>Related Videos</Text>
            {video.relatedVideos.map(item => (
              <RelatedVideoItem key={item.id} item={item} />
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}