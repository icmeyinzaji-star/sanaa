import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../styles/sharedStyles';

interface Preset {
  id: string;
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  values: number[];
}

const PRESETS: Preset[] = [
  { id: 'flat', name: 'Flat', icon: 'remove-outline', values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 'classical', name: 'Classical', icon: 'musical-notes', values: [0, 0, 0, 0, 0, 0, -2, -4, -4, -6] },
  { id: 'electronic', name: 'Electronic', icon: 'flash', values: [4, 3, 1, 0, -1, 0, 2, 4, 4, 3] },
  { id: 'hiphop', name: 'Hip-Hop', icon: 'mic', values: [4, 3, 1, 2, -1, -1, 0, 2, 3, 3] },
  { id: 'jazz', name: 'Jazz', icon: 'cafe', values: [3, 2, 1, 2, -1, -1, 0, 1, 2, 3] },
  { id: 'rock', name: 'Rock', icon: 'flame', values: [4, 3, 1, 0, -1, 0, 2, 3, 4, 4] },
  { id: 'pop', name: 'Pop', icon: 'star', values: [-1, 0, 2, 4, 5, 4, 2, 0, -1, -1] },
  { id: 'bass', name: 'Bass Boost', icon: 'water', values: [5, 4, 3, 1, 0, 0, 0, 0, 0, 0] },
  { id: 'vocal', name: 'Vocal', icon: 'person', values: [-2, -1, 0, 2, 4, 4, 2, 0, -1, -2] },
  { id: 'custom', name: 'Custom', icon: 'settings', values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
];

const BAND_LABELS = ['32', '64', '125', '250', '500', '1K', '2K', '4K', '8K', '16K'];

const Equalizer = ({ visible, onClose }) => {
  const [enabled, setEnabled] = useState(true);
  const [currentPreset, setCurrentPreset] = useState('flat');
  const [bandValues, setBandValues] = useState(PRESETS[0].values);
  const [bassBoost, setBassBoost] = useState(0);
  const [virtualizer, setVirtualizer] = useState(0);

  const handlePresetSelect = (preset) => {
    if (preset.id !== 'custom') {
      setCurrentPreset(preset.id);
      setBandValues([...preset.values]);
    }
  };

  const handleBandChange = (index, value) => {
    const newValues = [...bandValues];
    newValues[index] = value;
    setBandValues(newValues);
    setCurrentPreset('custom');
  };

  const resetToFlat = () => {
    setCurrentPreset('flat');
    setBandValues([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    setBassBoost(0);
    setVirtualizer(0);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Equalizer</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={colors.text.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.enableRow}>
            <View style={styles.enableInfo}>
              <Ionicons name="radio-button-on" size={20} color={colors.primary} />
              <Text style={styles.enableLabel}>Enable Equalizer</Text>
            </View>
            <TouchableOpacity
              style={[styles.toggleButton, enabled && styles.toggleButtonActive]}
              onPress={() => setEnabled(!enabled)}
            >
              <View style={[styles.toggleDot, enabled && styles.toggleDotActive]} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <Text style={styles.sectionTitle}>Presets</Text>
            <View style={styles.presetsGrid}>
              {PRESETS.map((preset) => (
                <TouchableOpacity
                  key={preset.id}
                  style={[styles.presetButton, currentPreset === preset.id && styles.presetButtonActive]}
                  onPress={() => handlePresetSelect(preset)}
                  disabled={!enabled}
                >
                  <Ionicons
                    name={preset.icon}
                    size={18}
                    color={currentPreset === preset.id ? colors.primary : colors.text.secondary}
                  />
                  <Text style={[styles.presetText, currentPreset === preset.id && styles.presetTextActive]}>
                    {preset.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Frequency Bands</Text>
            <View style={styles.bandsContainer}>
              {bandValues.map((value, index) => (
                <View key={index} style={styles.bandContainer}>
                  <Text style={styles.bandValue}>{value > 0 ? `+${value}` : value}</Text>
                  <View style={styles.sliderContainer}>
                    <TouchableOpacity
                      style={styles.sliderButton}
                      onPress={() => handleBandChange(index, Math.max(-12, value - 1))}
                      disabled={!enabled}
                    >
                      <Ionicons name="remove" size={12} color={enabled ? colors.text.primary : colors.text.tertiary} />
                    </TouchableOpacity>
                    <View style={styles.sliderTrack}>
                      <View
                        style={[
                          styles.sliderFill,
                          {
                            height: `${((value + 12) / 24) * 100}%`,
                            backgroundColor: value >= 0 ? colors.primary : colors.secondary,
                          },
                        ]}
                      />
                    </View>
                    <TouchableOpacity
                      style={styles.sliderButton}
                      onPress={() => handleBandChange(index, Math.min(12, value + 1))}
                      disabled={!enabled}
                    >
                      <Ionicons name="add" size={12} color={enabled ? colors.text.primary : colors.text.tertiary} />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.bandLabel}>{BAND_LABELS[index]}</Text>
                </View>
              ))}
            </View>

            <View style={styles.effectsSection}>
              <View style={styles.effectRow}>
                <View style={styles.effectInfo}>
                  <Text style={styles.effectLabel}>Bass Boost</Text>
                  <Text style={styles.effectValue}>{bassBoost}%</Text>
                </View>
                <View style={styles.effectControls}>
                  <TouchableOpacity
                    style={styles.effectButton}
                    onPress={() => setBassBoost(Math.max(0, bassBoost - 10))}
                    disabled={!enabled}
                  >
                    <Ionicons name="remove" size={16} color={enabled ? colors.text.primary : colors.text.tertiary} />
                  </TouchableOpacity>
                  <View style={styles.effectProgress}>
                    <View style={[styles.effectProgressFill, { width: `${bassBoost}%` }]} />
                  </View>
                  <TouchableOpacity
                    style={styles.effectButton}
                    onPress={() => setBassBoost(Math.min(100, bassBoost + 10))}
                    disabled={!enabled}
                  >
                    <Ionicons name="add" size={16} color={enabled ? colors.text.primary : colors.text.tertiary} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.effectRow}>
                <View style={styles.effectInfo}>
                  <Text style={styles.effectLabel}>Virtualizer</Text>
                  <Text style={styles.effectValue}>{virtualizer}%</Text>
                </View>
                <View style={styles.effectControls}>
                  <TouchableOpacity
                    style={styles.effectButton}
                    onPress={() => setVirtualizer(Math.max(0, virtualizer - 10))}
                    disabled={!enabled}
                  >
                    <Ionicons name="remove" size={16} color={enabled ? colors.text.primary : colors.text.tertiary} />
                  </TouchableOpacity>
                  <View style={styles.effectProgress}>
                    <View style={[styles.effectProgressFill, { width: `${virtualizer}%` }]} />
                  </View>
                  <TouchableOpacity
                    style={styles.effectButton}
                    onPress={() => setVirtualizer(Math.min(100, virtualizer + 10))}
                    disabled={!enabled}
                  >
                    <Ionicons name="add" size={16} color={enabled ? colors.text.primary : colors.text.tertiary} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <TouchableOpacity style={styles.resetButton} onPress={resetToFlat}>
              <Ionicons name="refresh" size={18} color={colors.primary} />
              <Text style={styles.resetText}>Reset to Default</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: colors.background.elevated,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.tertiary,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text.primary,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  enableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.tertiary,
  },
  enableInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  enableLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text.primary,
  },
  toggleButton: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  toggleButtonActive: {
    backgroundColor: colors.primary,
  },
  toggleDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.text.secondary,
  },
  toggleDotActive: {
    backgroundColor: '#fff',
    alignSelf: 'flex-end',
  },
  content: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 8,
  },
  presetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colors.background.tertiary,
    gap: 8,
  },
  presetButtonActive: {
    backgroundColor: colors.primary + '20',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  presetText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.text.secondary,
  },
  presetTextActive: {
    color: colors.primary,
  },
  bandsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  bandContainer: {
    alignItems: 'center',
    flex: 1,
  },
  bandValue: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.text.secondary,
    marginBottom: 8,
  },
  sliderContainer: {
    height: 120,
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
  },
  sliderButton: {
    width: 28,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sliderTrack: {
    width: 6,
    height: 80,
    backgroundColor: colors.background.tertiary,
    borderRadius: 3,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  sliderFill: {
    width: '100%',
    borderRadius: 3,
  },
  bandLabel: {
    fontSize: 9,
    color: colors.text.tertiary,
    marginTop: 8,
  },
  effectsSection: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 16,
  },
  effectRow: {
    backgroundColor: colors.background.tertiary,
    borderRadius: 12,
    padding: 16,
  },
  effectInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  effectLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.primary,
  },
  effectValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  effectControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  effectButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.background.elevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  effectProgress: {
    flex: 1,
    height: 6,
    backgroundColor: colors.background.elevated,
    borderRadius: 3,
    overflow: 'hidden',
  },
  effectProgressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginHorizontal: 20,
    marginTop: 16,
    backgroundColor: colors.background.tertiary,
    borderRadius: 12,
    gap: 8,
  },
  resetText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
});

export default Equalizer;