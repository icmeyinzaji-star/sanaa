import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, StyleSheet, Animated, Image, useWindowDimensions } from 'react-native';
import { useFocusEffect, useNavigationState } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/HomeScreen';
import BrowseScreen from '../screens/BrowseScreen';
import SearchScreen from '../screens/SearchScreen';
import ListenScreen from '../screens/ListenScreen';
import WatchScreen from '../screens/WatchScreen';
import ProfileScreen from '../screens/ProfileScreen';
import QueueScreen from '../screens/QueueScreen';
import LikedSongsScreen from '../screens/LikedSongsScreen';
import FollowedArtistsScreen from '../screens/FollowedArtistsScreen';

import MiniPlayer from '../components/MiniPlayer';
import PlayerModal from '../components/PlayerModal';
import { colors } from '../styles/sharedStyles';
import { useMusicPlayer } from '../contexts/AuthContext';

const SANAA_PINK = '#ed4787';
const SANAA_PURPLE = '#6865f1';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TabScreens() {
  const { setCurrentRoute } = useMusicPlayer();
  const navigationState = useNavigationState((state) => state);
  const scaleAnims = React.useRef(
    [0, 0, 0, 0, 0, 0].map(() => new Animated.Value(1))
  ).current;

  React.useEffect(() => {
    const currentRoute = navigationState.routes[navigationState.index]?.name;
    if (currentRoute) {
      setCurrentRoute(currentRoute);
    }
  }, [navigationState.index]);

  const animateTab = (index, focused) => {
    Animated.spring(scaleAnims[index], {
      toValue: focused ? 1.15 : 1,
      useNativeDriver: true,
      damping: 12,
      stiffness: 180,
    }).start();
  };

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#ed4787',
        tabBarInactiveTintColor: 'rgba(255,255,255,0.22)',
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => {
            animateTab(0, focused);
            return <SpotifyTabIcon icon="home" focused={focused} label="Accueil" />;
          },
        }}
      />
      <Tab.Screen
        name="Browse"
        component={BrowseScreen}
        options={{
          tabBarIcon: ({ focused }) => {
            animateTab(1, focused);
            return <SpotifyTabIcon icon="compass" focused={focused} label="Explorer" />;
          },
        }}
      />
      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{
          tabBarIcon: ({ focused }) => {
            animateTab(2, focused);
            return <SpotifyTabIcon icon="search" focused={focused} label="Recherche" />;
          },
        }}
      />
      <Tab.Screen
        name="Listen"
        component={ListenScreen}
        options={{
          tabBarIcon: ({ focused }) => {
            animateTab(3, focused);
            return <SpotifyTabIcon icon="musical-notes" focused={focused} label="Bibliothèque" />;
          },
        }}
      />
      <Tab.Screen
        name="Watch"
        component={WatchScreen}
        options={{
          tabBarIcon: ({ focused }) => {
            animateTab(4, focused);
            return <SpotifyTabIcon icon="videocam" focused={focused} label="Watch" />;
          },
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused }) => {
            animateTab(5, focused);
            return <SpotifyTabIcon icon="person" focused={focused} label="Profile" />;
          },
        }}
      />
    </Tab.Navigator>
  );
}

const SpotifyTabIcon = ({ icon, focused, label }) => (
  <View style={styles.tabIconWrapper}>
    <Animated.View style={{ transform: [{ scale: 1 }] }}>
      <Ionicons
        name={icon}
        size={focused ? 26 : 24}
        color={focused ? '#ed4787' : 'rgba(255,255,255,0.22)'}
      />
    </Animated.View>
    <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>
      {label}
    </Text>
    {focused && <View style={styles.activeIndicator} />}
  </View>
);

function MainStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={TabScreens} />
      <Stack.Screen 
        name="Queue" 
        component={QueueScreen}
        options={{
          presentation: 'card',
        }}
      />
      <Stack.Screen 
        name="LikedSongs" 
        component={LikedSongsScreen}
        options={{
          presentation: 'card',
        }}
      />
      <Stack.Screen 
        name="FollowedArtists" 
        component={FollowedArtistsScreen}
        options={{
          presentation: 'card',
        }}
      />
      <Stack.Screen 
        name="Watch" 
        component={WatchScreen}
        options={{
          presentation: 'card',
        }}
      />
    </Stack.Navigator>
  );
}

const TabNavigator = () => {
  const { currentRoute } = useMusicPlayer();

  return (
    <View style={styles.container}>
      <View style={styles.background} />
      <MainStack />
      <MiniPlayer currentRoute={currentRoute} />
      <PlayerModal />
      <View style={styles.homeIndicator} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#07070f',
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#07070f',
  },
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 65,
    backgroundColor: 'rgba(8,8,20,0.96)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.07)',
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 8,
    paddingBottom: 16,
    elevation: 0,
    shadowOpacity: 0,
  },
  tabBarHidden: {
    opacity: 0,
    height: 0,
    overflow: 'hidden',
  },
  tabIconWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 6,
    paddingBottom: 4,
    position: 'relative',
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.22)',
    marginTop: 4,
    letterSpacing: 0.3,
  },
  tabLabelActive: {
    color: '#ed4787',
    fontWeight: '700',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: -4,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#ed4787',
  },
  homeIndicator: {
    position: 'absolute',
    bottom: 8,
    left: '50%',
    marginLeft: -60,
    width: 120,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
});

export default TabNavigator;