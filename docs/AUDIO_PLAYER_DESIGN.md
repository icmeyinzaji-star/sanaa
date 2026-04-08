# SANAA Design System - AudioPlayer & TabNavigator

This document provides detailed design specifications for reproducing the AudioPlayer and TabNavigator components from the mobile app in the frontend web application.

---

## Color Palette

### Brand Colors
```css
--brand-pink: #ee4560;
--brand-purple: #6b64f2;
--brand-pink-light: #ed4787;
--brand-purple-light: #6865f1;
```

### Background Colors
```css
--bg-primary: #0a0a0a;
--bg-secondary: #121212;
--bg-tertiary: #1e1e1e;
--bg-dark: #07070f;
--bg-card: #181818;
```

### Text Colors
```css
--text-primary: #ffffff;
--text-secondary: #b3b3b3;
--text-muted: #727272;
```

---

## AudioPlayer Component

### Layout Structure

**Mini Player (Bottom Bar)**
- Fixed position at bottom: `bottom-0`, `left-0`, `right-0`
- Height: `h-24` (96px)
- Background: `bg-gradient-to-t from-black via-gray-900 to-gray-900`
- Border top: `border-t border-gray-800`

**Expanded Player**
- Height: `h-96` (384px)
- Full-screen view with album art centered

### Components

#### 1. Progress Bar
```css
/* Container */
.h-1
.bg-gray-700
.cursor-pointer
.group

/* Fill - gradient */
.bg-gradient-to-r
.from-purple-500
.to-pink-500
.relative

/* Thumb - appears on hover */
.w-3.h-3
.bg-white
.rounded-full
.opacity-0
.group-hover:opacity-100
```

#### 2. Track Info (Left Section)
```css
/* Track image container */
.w-14.h-14
.rounded-lg
.overflow-hidden
.relative

/* Image placeholder gradient */
.bg-gradient-to-br
.from-purple-600
.to-pink-600

/* Track title */
.text-white
.font-medium
.truncate

/* Artist name */
.text-gray-400
.text-sm
.truncate
```

#### 3. Center Controls
```css
/* Shuffle/Repeat buttons */
.p-2
.text-gray-400
/* Active state */
.text-purple-500

/* Play/Pause button */
.w-14.h-14
.rounded-full
.bg-white
.flex.items-center.justify-center

/* Previous/Next */
.p-2
.text-gray-400
.hover:text-white
```

#### 4. Right Controls (Volume & Time)
```css
/* Time display */
.text-gray-400
.text-sm

/* Volume slider */
.w-24.h-1
.bg-gray-700
.rounded-lg
.accent-purple-500

/* Volume icons */
.text-gray-400
.hover:text-white
```

#### 5. Favorite Button
```css
/* Inactive */
.text-gray-400

/* Active - fill & color */
.fill-pink-500
.text-pink-500
```

### Animations (Framer Motion)

```javascript
// Player entrance
{
  initial: { y: 100, opacity: 0 },
  animate: { y: 0, opacity: 1 }
}

// Album cover hover
{
  whileHover: { scale: 1.05 },
  whileTap: { scale: 0.95 }
}

// Button interactions
{
  whileHover: { scale: 1.1 },
  whileTap: { scale: 0.9 }
}

// Progress bar thumb hover
{
  whileHover: { scaleY: 2 }
}
```

### Expanded View

```css
/* Album art large */
.w-64.h-64
.rounded-2xl
.overflow-hidden
.shadow-2xl

/* Title & Artist */
.text-2xl.font-bold.text-white
.text-gray-400.text-lg
```

---

## TabNavigator Component

### Tab Bar Structure

```css
/* Container */
.fixed.bottom-0.left-0.right-0
.h-16
.bg-black
.border-t.border-gray-800

/* Active tab tint */
.tabBarActiveTintColor: #ee4560

/* Inactive tab tint */
.tabBarInactiveTintColor: #b3b3b3
```

### Tab Icon Component

```css
/* Icon wrapper */
.items-center.justify-center
.min-w-60
.relative

/* Label */
.font-medium.text-xs
.mt-2

/* Active indicator dot */
.w-2.h-2
.rounded-full
.bg-pink-500
/* Position: top-0, center */
```

### Icons Mapping

| Tab | Icon (Ionicons) | Label |
|-----|-----------------|-------|
| Home | `home` | Home |
| Browse | `search` | Search |
| Search | `musical-notes` | Listen |
| Watch | `videocam` | Watch |
| Profile | `person` | Profile |

---

## Mobile AudioPlayer (Reference)

### Key Visual Elements

**1. Album Art with Spinning Ring**
```javascript
// Animated values
albumArtRotation: Animated.Value (0-1)
ringRotation: Animated.Value (0-1)
glowOpacity: Animated.Value (0.3)
albumScale: Animated.Value (1)

// Interpolations
rotationInterpolated: inputRange [0,1] → outputRange ['0deg','360deg']
ringRotationInterpolated: inputRange [0,1] → outputRange ['0deg','360deg']

// Animation durations
albumRotation: 20000ms (full rotation)
ringRotation: 8000ms
glow pulse: 2500ms cycle
scale pulse: 3500ms cycle
```

**2. Gradient Colors**
```javascript
const BRAND_PINK = '#ed4787';
const BRAND_PURPLE = '#6865f1';
const DARK_BG = '#07070f';

// Background gradient
colors={['#07070f', '#0d0d1e', '#0a0a18', '#070712']}

// Progress gradient
colors={[BRAND_PINK, BRAND_PURPLE]}

// Button gradient
colors={[BRAND_PINK, BRAND_PURPLE]}
```

**3. Styles Object Reference**
```javascript
const s = {
  container: { flex: 1, backgroundColor: DARK_BG },
  bg: { ...StyleSheet.absoluteFillObject },
  orb1: { position: 'absolute', top: -50, right: -50, width: 200, height: 200, borderRadius: 100, backgroundColor: BRAND_PINK, opacity: 0.15 },
  orb2: { position: 'absolute', bottom: 100, left: -30, width: 150, height: 150, borderRadius: 75, backgroundColor: BRAND_PURPLE, opacity: 0.1 },
  albumSection: { alignItems: 'center', paddingTop: 40 },
  spinRing: { position: 'absolute', width: ALBUM_SIZE + 20, height: ALBUM_SIZE + 20, borderRadius: (ALBUM_SIZE + 20) / 2 },
  albumGlow: { position: 'absolute', width: ALBUM_SIZE + 40, height: ALBUM_SIZE + 40, borderRadius: (ALBUM_SIZE + 40) / 2, backgroundColor: BRAND_PINK, opacity: 0.3 },
  albumWrapper: { width: ALBUM_SIZE, height: ALBUM_SIZE, borderRadius: ALBUM_SIZE / 2, overflow: 'hidden' },
  albumDisc: { ...StyleSheet.absoluteFillObject, borderRadius: ALBUM_SIZE / 2 },
  albumCover: { width: ALBUM_SIZE * 0.75, height: ALBUM_SIZE * 0.75, borderRadius: ALBUM_SIZE * 0.75 / 2, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  progressSection: { paddingHorizontal: 32, marginTop: 30 },
  progressTrack: { height: 4, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 2 },
  progressFill: { height: '100%', borderRadius: 2 },
  progressThumb: { position: 'absolute', top: -6, width: 16, height: 16, borderRadius: 8, backgroundColor: '#fff', marginLeft: -8 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 20, gap: 24 },
  ctrlBtn: { padding: 10 },
  ctrlBtnActive: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 20 },
  playBtn: { width: 72, height: 72, borderRadius: 36, justifyContent: 'center', alignItems: 'center' },
  volumeRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 32, marginTop: 20 },
  volSlider: { flex: 1, marginHorizontal: 12, height: 40, justifyContent: 'center' },
  volTrack: { height: 4, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 2 },
  volFill: { height: '100%', borderRadius: 2 },
  volThumb: { position: 'absolute', top: -6, width: 14, height: 14, borderRadius: 7, backgroundColor: '#fff', marginLeft: -7 },
}
```

---

## Tailwind Classes Quick Reference

### Gradients
```css
from-pink-500.to-purple-500
from-purple-500.to-pink-500
from-purple-600.to-pink-600
from-black.via-gray-900.to-gray-900
```

### Colors
```css
text-pink-500
text-purple-500
bg-pink-500
bg-purple-500
fill-pink-500
```

### Spacing
```css
p-2.p-3.p-4
px-4.py-3
gap-4.gap-6
```

### Sizing
```css
w-14.h-14 (56px)
w-64.h-64 (256px)
rounded-lg.rounded-full.rounded-2xl
```

### Animations
```css
duration-300.duration-500
transition-all
```

---

## Implementation Checklist

### For Frontend AudioPlayer:
- [ ] Bottom fixed player with gradient background
- [ ] Progress bar with purple-pink gradient
- [ ] Track info section with image and text
- [ ] Center controls (shuffle, prev, play/pause, next, repeat)
- [ ] Right controls (time, volume, expand)
- [ ] Favorite button with pink active state
- [ ] Framer Motion animations
- [ ] Expanded view with large album art

### For Frontend TabNavigator:
- [ ] Fixed bottom tab bar
- [ ] Custom tab icons with active indicator
- [ ] Pink active color (#ee4560)
- [ ] Gray inactive color (#b3b3b3)
- [ ] No labels, icon-only tabs
- [ ] Animated tab press

---

## Usage Example

```tsx
// AudioPlayer usage
<AudioPlayer
  audio={currentTrack}
  isPlaying={isPlaying}
  currentTime={position}
  duration={duration}
  volume={volume}
  isMuted={isMuted}
  isRepeat={repeatMode === 'all'}
  isShuffle={shuffleMode}
  isFavorite={isFavorite(currentTrack.id)}
  onPlayPause={togglePlayPause}
  onSeek={seekTo}
  onVolumeChange={setVolume}
  onMuteToggle={toggleMute}
  onRepeatToggle={toggleRepeat}
  onShuffleToggle={toggleShuffle}
  onFavoriteToggle={() => toggleFavorite(currentTrack)}
  onNext={nextTrack}
  onPrevious={previousTrack}
  onExpand={() => setIsExpanded(!isExpanded)}
  isExpanded={isExpanded}
/>
```