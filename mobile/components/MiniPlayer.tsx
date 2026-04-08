import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
  Animated,
  PanResponder,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMusicPlayer } from '../contexts/AuthContext';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../styles/sharedStyles';

const { width } = Dimensions.get('window');
const SANAA_PINK = '#ee4560';
const NEON_PURPLE = '#a855f7';

const MiniPlayer = ({ currentRoute }) => {
  const {
    currentTrack,
    isPlaying,
    position,
    duration,
    pauseTrack,
    resumeTrack,
    nextTrack,
    previousTrack,
    openPlayerModal,
    sourceTab,
    showPlayerModal,
  } = useMusicPlayer();

  const navigation = useNavigation();
  const slideAnim = React.useRef(new Animated.Value(0)).current;
  const translateX = React.useRef(new Animated.Value(0)).current;
  const [isDismissed, setIsDismissed] = React.useState(false);
  const [lastTrackId, setLastTrackId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (currentTrack && currentTrack.id !== lastTrackId) {
      setIsDismissed(false);
      setLastTrackId(currentTrack.id);
    }
  }, [currentTrack, lastTrackId]);

  React.useEffect(() => {
    if (!currentTrack) {
      slideAnim.setValue(0);
      return;
    }
    
    if (isDismissed) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.spring(slideAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 70,
        friction: 10,
      }).start();
    }
  }, [currentTrack, isDismissed]);

  const dismissMiniPlayer = (callback?: () => void) => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setIsDismissed(true);
      callback?.();
    });
  };

  const panResponder = React.useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 10;
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dx < 0) {
          translateX.setValue(gestureState.dx);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < -80) {
          Animated.timing(translateX, {
            toValue: -400,
            duration: 150,
            useNativeDriver: true,
          }).start(() => {
            dismissMiniPlayer(() => {
              translateX.setValue(0);
            });
          });
        } else {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  if (!currentTrack) {
    return null;
  }

  const showMiniPlayer = !showPlayerModal && (sourceTab === currentRoute || sourceTab === null) && !isDismissed;

  if (!showMiniPlayer) {
    return null;
  }

  const progress = duration > 0 ? (position / duration) * 100 : 0;

  const handlePlayPause = () => {
    if (isPlaying) {
      pauseTrack();
    } else {
      resumeTrack();
    }
  };

  const handlePlayerPress = () => {
    openPlayerModal();
  };

  const handleQueuePress = () => {
    // @ts-ignore - navigation typing issue
    navigation.navigate('Queue');
  };

  const handleClose = () => {
    dismissMiniPlayer();
  };

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.container,
        {
          transform: [
            {
              translateY: slideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [120, 0],
              }),
            },
            {
              translateX: translateX,
            },
          ],
        },
      ]}
    >
      <TouchableOpacity
        style={styles.touchable}
        onPress={handlePlayerPress}
        activeOpacity={0.88}
      >
        <View style={styles.glassContainer}>
          {/* Barre de progression avec aurora glow */}
          <LinearGradient
            colors={[NEON_PURPLE, SANAA_PINK, '#ff8a65']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.progressContainer, { width: `${progress}%` }]}
          />

          {/* Close button */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={handleClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="close" size={14} color="rgba(255,255,255,0.4)" />
          </TouchableOpacity>

          <View style={styles.content}>
            {/* Image avec profondeur */}
            <View style={styles.imageWrapper}>
              {(currentTrack.image_url ||
                currentTrack.thumbnail_url ||
                currentTrack.cover_art_url) ? (
                <Image
                  source={{
                    uri:
                      currentTrack.image_url ||
                      currentTrack.thumbnail_url ||
                      currentTrack.cover_art_url,
                  }}
                  style={styles.trackImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.placeholderImage}>
                  <Ionicons
                    name="musical-notes"
                    size={20}
                    color="rgba(255,255,255,0.4)"
                  />
                </View>
              )}
            </View>

            {/* Infos piste - typographie luxe */}
            <View style={styles.trackInfo}>
              <Text style={styles.trackTitle} numberOfLines={1}>
                {currentTrack.title || 'Unknown Track'}
              </Text>
              <Text style={styles.trackArtist} numberOfLines={1}>
                {currentTrack.artist_name || 'Unknown Artist'}
              </Text>
            </View>

            {/* Contrôles premium avec glow */}
            <View style={styles.controls}>
              <TouchableOpacity
                style={styles.controlButton}
                onPress={previousTrack}
                hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
              >
                <Ionicons name="play-skip-back" size={18} color="rgba(255,255,255,0.5)" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.playButton}
                onPress={handlePlayPause}
                hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
              >
                <Ionicons
                  name={isPlaying ? 'pause' : 'play'}
                  size={16}
                  color="#fff"
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.controlButton}
                onPress={nextTrack}
                hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
              >
                <Ionicons name="play-skip-forward" size={18} color="rgba(255,255,255,0.5)" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.controlButton}
                onPress={handleQueuePress}
                hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
              >
                <Ionicons name="list" size={18} color="rgba(255,255,255,0.5)" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 70,
    left: 12,
    right: 12,
    zIndex: 20,
  },
  touchable: {
    flex: 1,
    borderRadius: 18,
    overflow: 'hidden',
  },
  glassContainer: {
    flex: 1,
    backgroundColor: 'rgba(18,18,32,0.95)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 32,
    elevation: 20,
    overflow: 'hidden',
  },
  progressContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  closeButton: {
    position: 'absolute',
    top: -6,
    left: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(16,16,30,0.96)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#ed4787',
    borderRadius: 2,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 12,
  },
  imageWrapper: {
    width: 40,
    height: 40,
    borderRadius: 10,
    overflow: 'hidden',
    flexShrink: 0,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(237,71,135,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  trackImage: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(237,71,135,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  trackInfo: {
    flex: 1,
    minWidth: 0,
  },
  trackTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#fff',
  },
  trackArtist: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 1,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  controlButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#ed4787',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#ed4787',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  playGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  queueButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default MiniPlayer;