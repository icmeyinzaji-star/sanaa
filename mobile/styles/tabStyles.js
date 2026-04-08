import { StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const tabStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080814',
  },
  
  // Background
  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#080814',
    overflow: 'hidden',
  },
  orb1: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'transparent',
    top: -60,
    right: -60,
  },
  orb2: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'transparent',
    bottom: 120,
    left: -80,
  },
  orb3: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'transparent',
    top: '42%',
    left: '28%',
  },
  grid: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.3,
  },

  // Tab Bar
  tabBar: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    height: 65,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    borderRadius: 20,
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  
  // Tab Item
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    position: 'relative',
  },
  tabIcon: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.25)',
  },
  tabIconActive: {
    color: '#ed4787',
  },
  tabDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'transparent',
    marginTop: 4,
  },
  tabDotActive: {
    backgroundColor: '#ed4787',
  },

  // Mini Player
  miniPlayer: {
    position: 'absolute',
    bottom: 95,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniPlayerThumb: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginRight: 12,
  },
  miniPlayerInfo: {
    flex: 1,
  },
  miniPlayerTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 2,
  },
  miniPlayerArtist: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
  },
  miniPlayerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },

  // Home Indicator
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

export default tabStyles;