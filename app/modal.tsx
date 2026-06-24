import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useRef, useState } from 'react';
import { PanResponder, Platform, View as RNView, ScrollView, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';

import { Text, View } from '@/components/Themed';
import { usePoints } from '@/db/points';

const ACTIVITIES = [
  // Spending Activities
  { id: 'scrolling', name: 'Scrolling', emoji: '📱', baseCost: 15 },
  { id: 'youtube', name: 'YouTube', emoji: '🎥', baseCost: 12 },
  { id: 'gaming', name: 'Gaming', emoji: '🎮', baseCost: 10 },
  { id: 'tv', name: 'Watching TV', emoji: '📺', baseCost: 10 },
  { id: 'snacks', name: 'Snacks', emoji: '🍿', baseCost: 10 },

  // Gaining Activities
  { id: 'coding', name: 'Coding', emoji: '💻', baseCost: 15 },
  { id: 'studying', name: 'Studying', emoji: '📚', baseCost: 15 },
  { id: 'exercising', name: 'Exercising', emoji: '🏋️', baseCost: 20 },
  { id: 'reading', name: 'Reading', emoji: '📖', baseCost: 10 },
];

const ACTIVITY_MODIFIERS: Record<string, Array<{ id: string; label: string; costModifier: number; description: string }>> = {
  // Spending Modifiers
  tv: [
    { id: 'alone', label: '👤 Alone', costModifier: 0, description: 'Default watching session' },
    { id: 'friends', label: '👥 With Friends', costModifier: -4, description: 'Social watching (Half points! -4 pts)' },
    { id: 'slop', label: '🐷 Slop Content', costModifier: 2, description: 'Mindless reality / trash TV (+2 pts)' },
    { id: 'both', label: '👥🐷 Friends & Slop', costModifier: -2, description: 'Social watching with low-value content (-2 pts)' },
  ],
  gaming: [
    { id: 'alone', label: '👤 Alone', costModifier: 0, description: 'Single player session' },
    { id: 'friends', label: '👥 With Friends', costModifier: -5, description: 'Co-op/Multiplayer (Half points! -5 pts)' },
    { id: 'slop', label: '🐷 Slop Gaming', costModifier: 3, description: 'Mindless/addictive clickers or gacha (+3 pts)' },
    { id: 'both', label: '👥🐷 Friends & Slop', costModifier: -2, description: 'Co-op mindless gaming (-2 pts)' },
  ],
  scrolling: [
    { id: 'alone', label: '👤 Alone', costModifier: 0, description: 'Mindless scroll' },
    { id: 'friends', label: '👥 With Friends', costModifier: -7, description: 'Sharing memes (Half points! -7 pts)' },
    { id: 'snacks', label: '🍿 With Snacks', costModifier: 3, description: 'Munching & scrolling (+3 pts)' },
    { id: 'both', label: '👥🍿 Friends & Snacks', costModifier: -4, description: 'Sharing memes & food (-4 pts)' },
  ],
  youtube: [
    { id: 'alone', label: '👤 Alone', costModifier: 0, description: 'Watching creators' },
    { id: 'friends', label: '👥 With Friends', costModifier: -6, description: 'Watching together (Half points! -6 pts)' },
    { id: 'slop', label: '🐷 Slop Content', costModifier: 3, description: 'Brainrot / endless Shorts (+3 pts)' },
    { id: 'both', label: '👥🐷 Friends & Slop', costModifier: -3, description: 'Watching brainrot with friends (-3 pts)' },
  ],
  snacks: [
    { id: 'healthy', label: '🍎 Healthy Snack', costModifier: -5, description: 'Fruit, nuts, or veggies (-5 pts)' },
    { id: 'unhealthy', label: '🍩 Unhealthy Snack', costModifier: 5, description: 'Chips, candy, or soda (+5 pts)' },
  ],

  // Gaining Modifiers
  coding: [
    { id: 'normal', label: '💻 Normal Session', costModifier: 0, description: 'Standard coding flow' },
    { id: 'hard', label: '🧠 Hard Project', costModifier: 10, description: 'Complex architecture or debugging (+10 pts)' },
    { id: 'oss', label: '🤝 Open Source', costModifier: 5, description: 'Contributing to open source projects (+5 pts)' },
    { id: 'tutorial', label: '📖 Code Tutorial', costModifier: -5, description: 'Following along with tutorials (-5 pts)' },
  ],
  studying: [
    { id: 'homework', label: '✏️ Homework', costModifier: 0, description: 'Completing assignments' },
    { id: 'exam', label: '📝 Exam Prep', costModifier: 8, description: 'High intensity exam preparation (+8 pts)' },
    { id: 'review', label: '🔍 Reviewing Notes', costModifier: -2, description: 'Light reading/review (-2 pts)' },
    { id: 'group', label: '👥 Group Study', costModifier: -3, description: 'Studying with peers (-3 pts)' },
  ],
  exercising: [
    { id: 'yoga', label: '🧘 Yoga / Stretch', costModifier: 0, description: 'Flexibility and mobility' },
    { id: 'cardio', label: '🏃 Heavy Cardio', costModifier: 10, description: 'HIIT, running or cycling (+10 pts)' },
    { id: 'weights', label: '🏋️ Weightlifting', costModifier: 5, description: 'Strength training (+5 pts)' },
    { id: 'walk', label: '🚶 Light Walk', costModifier: -5, description: 'Easy recovery walk (-5 pts)' },
  ],
  reading: [
    { id: 'fiction', label: '📖 Fiction', costModifier: 0, description: 'Standard reading session' },
    { id: 'technical', label: '💻 Tech Book', costModifier: 8, description: 'Coding/technical literature (+8 pts)' },
    { id: 'nonfiction', label: '🧠 Non-Fiction', costModifier: 4, description: 'Educational reading (+4 pts)' },
    { id: 'audiobook', label: '🎧 Audiobook', costModifier: -3, description: 'Listening on the go (-3 pts)' },
  ],
};

interface CustomSliderProps {
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  step?: number;
  isDark: boolean;
  setScrollEnabled: (enabled: boolean) => void;
}

function CustomSlider({
  value,
  onChange,
  min = 0.5,
  max = 4.0,
  step = 0.5,
  isDark,
  setScrollEnabled
}: CustomSliderProps) {
  const [trackWidth, setTrackWidth] = useState(0);
  const trackRef = useRef<RNView>(null);
  const trackLeft = useRef(0);

  const handleLayout = () => {
    trackRef.current?.measureInWindow((x, y, width, height) => {
      if (width > 0) {
        trackLeft.current = x;
        setTrackWidth(width);
      }
    });
  };

  const updateValueFromGesture = (pageX: number) => {
    if (trackWidth <= 0) return;
    const relativeX = pageX - trackLeft.current;
    const percent = Math.max(0, Math.min(1, relativeX / trackWidth));
    const rawValue = min + percent * (max - min);
    const stepped = Math.round(rawValue / step) * step;
    onChange(Math.max(min, Math.min(max, stepped)));
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt, gestureState) => {
        setScrollEnabled(false);
        trackRef.current?.measureInWindow((x, y, width, height) => {
          if (width > 0) {
            trackLeft.current = x;
            setTrackWidth(width);
            const relativeX = evt.nativeEvent.pageX - x;
            const percent = Math.max(0, Math.min(1, relativeX / width));
            const rawValue = min + percent * (max - min);
            const stepped = Math.round(rawValue / step) * step;
            onChange(Math.max(min, Math.min(max, stepped)));
          }
        });
      },
      onPanResponderMove: (evt, gestureState) => {
        updateValueFromGesture(evt.nativeEvent.pageX);
      },
      onPanResponderRelease: () => {
        setScrollEnabled(true);
      },
      onPanResponderTerminate: () => {
        setScrollEnabled(true);
      },
    })
  ).current;

  const ticks = [];
  for (let val = min; val <= max; val += step) {
    ticks.push(val);
  }

  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <RNView style={styles.sliderOuterContainer}>
      <RNView style={styles.sliderHeader}>
        <Text style={styles.sliderLabel}>Duration of Activity:</Text>
        <Text style={styles.sliderValueText}>{value} hr{value !== 1 ? 's' : ''}</Text>
      </RNView>

      <RNView style={styles.sliderRow}>
        <TouchableOpacity
          style={[styles.stepperButton, isDark ? styles.stepperButtonDark : styles.stepperButtonLight]}
          onPress={() => onChange(Math.max(min, value - step))}
          activeOpacity={0.7}
        >
          <Text style={[styles.stepperText, { color: isDark ? '#ffffff' : '#000000' }]}>−</Text>
        </TouchableOpacity>

        <RNView
          ref={trackRef}
          onLayout={handleLayout}
          style={[styles.sliderTrackContainer, isDark ? styles.trackDark : styles.trackLight]}
          {...panResponder.panHandlers}
        >
          <RNView
            style={[
              styles.sliderTrackFill,
              { width: `${percentage}%` }
            ]}
          />
          <RNView
            style={[
              styles.sliderThumb,
              { left: `${percentage}%` }
            ]}
          />
        </RNView>

        <TouchableOpacity
          style={[styles.stepperButton, isDark ? styles.stepperButtonDark : styles.stepperButtonLight]}
          onPress={() => onChange(Math.min(max, value + step))}
          activeOpacity={0.7}
        >
          <Text style={[styles.stepperText, { color: isDark ? '#ffffff' : '#000000' }]}>+</Text>
        </TouchableOpacity>
      </RNView>

      <RNView style={styles.ticksContainer}>
        {ticks.map((t) => {
          const tickPercent = ((t - min) / (max - min)) * 100;
          const isSelected = Math.abs(t - value) < 0.01;
          return (
            <TouchableOpacity
              key={t}
              style={[
                styles.tickTouchable,
                { left: `${tickPercent}%` }
              ]}
              onPress={() => onChange(t)}
            >
              <RNView style={[styles.tickDot, isSelected && styles.tickDotActive]} />
              <Text style={[styles.tickText, isSelected && styles.tickTextActive]}>
                {t}h
              </Text>
            </TouchableOpacity>
          );
        })}
      </RNView>
    </RNView>
  );
}

export default function ModalScreen() {
  const { points, updatePoints } = usePoints();
  const { activityId } = useLocalSearchParams<{ activityId?: string }>();
  const colorScheme = useColorScheme() ?? 'light';
  const isDark = colorScheme === 'dark';

  const currentActivityId = activityId && ACTIVITY_MODIFIERS[activityId] ? activityId : 'tv';
  const activeActivity = ACTIVITIES.find(a => a.id === currentActivityId)!;
  const currentModifiers = ACTIVITY_MODIFIERS[currentActivityId];

  const isEarning = ['coding', 'studying', 'exercising', 'reading'].includes(currentActivityId);

  const [selectedModifier, setSelectedModifier] = useState(currentModifiers[0]);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [hours, setHours] = useState(1.0);
  const [scrollEnabled, setScrollEnabled] = useState(true);

  const finalCost = Math.round((activeActivity.baseCost + selectedModifier.costModifier) * hours);

  const handleSpend = async () => {
    if (points === null) return;

    if (!isEarning && points < finalCost) {
      setErrorMessage(`Insufficient balance! Need ${finalCost} pts, but you only have ${points} pts.`);
      setStatus('error');
      return;
    }

    try {
      const newPoints = isEarning ? points + finalCost : points - finalCost;
      await updatePoints(newPoints);
      setStatus('success');
      // Go back to the previous screen after 1 second so the user can see the success checkmark
      setTimeout(() => {
        router.back();
      }, 1000);
    } catch (err) {
      setErrorMessage(isEarning ? 'Failed to process points reward.' : 'Failed to process points deduction.');
      setStatus('error');
    }
  };

  // Theme-dependent styles
  const themeStyles = {
    container: {
      backgroundColor: isDark ? '#000000' : '#f3f4f6',
    },
    detailCard: {
      backgroundColor: isDark ? '#121214' : '#ffffff',
      borderColor: isDark ? '#2e2e38' : '#e5e7eb',
    },
    detailTitle: {
      color: isDark ? '#ffffff' : '#111827',
    },
    detailSub: {
      color: isDark ? '#9ca3af' : '#6b7280',
    },
    optionPill: (selected: boolean) => ({
      backgroundColor: selected
        ? '#7c3aed'
        : (isDark ? '#1c1c20' : '#f9fafb'),
      borderColor: selected
        ? '#7c3aed'
        : (isDark ? '#2e2e38' : '#e5e7eb'),
    }),
    optionLabel: (selected: boolean) => ({
      color: selected
        ? '#ffffff'
        : (isDark ? '#f3f4f6' : '#111827'),
    }),
    optionDesc: (selected: boolean) => ({
      color: selected
        ? '#e9d5ff'
        : (isDark ? '#9ca3af' : '#6b7280'),
    }),
    optionCost: (selected: boolean) => ({
      color: selected
        ? '#ffffff'
        : (isDark ? '#f3f4f6' : '#111827'),
    }),
    budgetBubble: {
      backgroundColor: isDark ? '#1e1b4b' : '#e0e7ff',
      borderColor: isDark ? '#4338ca' : '#c7d2fe',
    },
    budgetText: {
      color: isDark ? '#c7d2fe' : '#4338ca',
    }
  };

  return (
    <View style={[styles.container, themeStyles.container]}>
      <ScrollView scrollEnabled={scrollEnabled} contentContainerStyle={styles.scrollContainer}>
        {/* BUDGET HEADER */}
        {points !== null && (
          <RNView style={[styles.budgetBubble, themeStyles.budgetBubble]}>
            <Text style={[styles.budgetText, themeStyles.budgetText]}>
              Current Budget: <Text style={{ fontWeight: 'bold' }}>{points} pts</Text>
            </Text>
          </RNView>
        )}

        {/* DETAILS CONFIGURATION CARD */}
        <RNView style={[styles.detailCard, themeStyles.detailCard]}>
          <RNView style={styles.detailHeader}>
            <Text style={styles.detailEmoji}>{activeActivity.emoji}</Text>
            <RNView style={{ backgroundColor: 'transparent' }}>
              <Text style={[styles.detailTitle, themeStyles.detailTitle]}>Configure {activeActivity.name}</Text>
              <Text style={[styles.detailSub, themeStyles.detailSub]}>
                {isEarning ? 'Base Reward' : 'Base Cost'}: {activeActivity.baseCost} pts
              </Text>
            </RNView>
          </RNView>

          <RNView style={styles.divider} />

          {/* ERROR ALERT */}
          {status === 'error' && (
            <RNView style={styles.errorBanner}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </RNView>
          )}

          <Text style={styles.dropdownLabel}>Select Modifier Option:</Text>

          {/* MODIFIERS LIST */}
          <RNView style={styles.optionsList}>
            {currentModifiers.map((mod) => {
              const isSelected = selectedModifier.id === mod.id;
              const cost = activeActivity.baseCost + mod.costModifier;
              return (
                <TouchableOpacity
                  key={mod.id}
                  style={[styles.optionPill, themeStyles.optionPill(isSelected)]}
                  onPress={() => {
                    setSelectedModifier(mod);
                    if (status === 'error') setStatus('idle');
                  }}
                  activeOpacity={0.7}
                  disabled={status === 'success'}
                >
                  <RNView style={styles.optionInfo}>
                    <Text style={[styles.optionLabel, themeStyles.optionLabel(isSelected)]}>
                      {mod.label}
                    </Text>
                    <Text style={[styles.optionDesc, themeStyles.optionDesc(isSelected)]}>
                      {mod.description}
                    </Text>
                  </RNView>
                  <Text style={[styles.optionCost, themeStyles.optionCost(isSelected)]}>
                    {isEarning ? '+' : ''}{cost} pts
                  </Text>
                </TouchableOpacity>
              );
            })}
          </RNView>

          <RNView style={styles.divider} />

          {/* DURATION SLIDER */}
          <CustomSlider
            value={hours}
            onChange={(val) => {
              setHours(val);
              if (status === 'error') setStatus('idle');
            }}
            isDark={isDark}
            setScrollEnabled={setScrollEnabled}
          />

          {/* POINT COST CALCULATION BREAKDOWN */}
          <RNView style={[styles.calcContainer, isDark ? styles.calcContainerDark : styles.calcContainerLight]}>
            <Text style={styles.calcLabel}>
              {isEarning ? 'Earned' : 'Cost'}: ({activeActivity.baseCost} base {selectedModifier.costModifier !== 0 ? `${selectedModifier.costModifier > 0 ? '+' : ''}${selectedModifier.costModifier} mod` : ''}) × {hours} hr{hours !== 1 ? 's' : ''}
            </Text>
            <Text style={[styles.calcValue, { color: isDark ? '#ffffff' : '#111827' }]}>
              {isEarning ? '+' : ''}{finalCost} pts
            </Text>
          </RNView>

          <RNView style={styles.divider} />

          {/* ACTION BUTTON */}
          <TouchableOpacity
            style={[
              styles.actionButton,
              status === 'success' && styles.actionButtonSuccess,
              status !== 'success' && !isEarning && points !== null && points < finalCost && styles.actionButtonDisabled
            ]}
            onPress={handleSpend}
            activeOpacity={0.8}
            disabled={status === 'success'}
          >
            <Text style={styles.actionButtonText}>
              {status === 'success'
                ? (isEarning ? '✓ Earned Successfully!' : '✓ Spent Successfully!')
                : (isEarning ? `Confirm & Earn ${finalCost} pts` : `Confirm & Spend ${finalCost} pts`)
              }
            </Text>
          </TouchableOpacity>

          {status !== 'success' && (
            <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()} activeOpacity={0.7}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          )}
        </RNView>
      </ScrollView>

      {/* StatusBar configuration */}
      <StatusBar style={Platform.OS === 'ios' ? 'light' : 'auto'} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    padding: 24,
    justifyContent: 'center',
    flexGrow: 1,
  },
  budgetBubble: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 20,
  },
  budgetText: {
    fontSize: 14,
    fontWeight: '600',
  },
  detailCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: 'transparent',
  },
  detailEmoji: {
    fontSize: 42,
  },
  detailTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  detailSub: {
    fontSize: 13,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(156, 163, 175, 0.15)',
    marginVertical: 20,
  },
  errorBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderColor: '#ef4444',
    borderWidth: 1,
    padding: 14,
    borderRadius: 12,
    marginBottom: 20,
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  dropdownLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 12,
  },
  optionsList: {
    gap: 10,
    backgroundColor: 'transparent',
    marginBottom: 24,
  },
  optionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  optionInfo: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingRight: 8,
  },
  optionLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  optionDesc: {
    fontSize: 12,
    marginTop: 3,
  },
  optionCost: {
    fontSize: 16,
    fontWeight: '800',
  },
  actionButton: {
    backgroundColor: '#7c3aed',
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  actionButtonSuccess: {
    backgroundColor: '#10b981',
    shadowColor: '#10b981',
  },
  actionButtonDisabled: {
    backgroundColor: '#9ca3af',
    shadowOpacity: 0,
    elevation: 0,
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    alignItems: 'center',
    marginTop: 16,
  },
  cancelButtonText: {
    color: '#6b7280',
    fontSize: 14,
    fontWeight: '600',
  },
  sliderOuterContainer: {
    marginVertical: 4,
    backgroundColor: 'transparent',
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: 'transparent',
  },
  sliderLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  sliderValueText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#7c3aed',
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'transparent',
  },
  stepperButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  stepperButtonLight: {
    backgroundColor: '#ffffff',
    borderColor: '#e5e7eb',
  },
  stepperButtonDark: {
    backgroundColor: '#1e1e24',
    borderColor: '#2e2e38',
  },
  stepperText: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 22,
  },
  sliderTrackContainer: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    position: 'relative',
    justifyContent: 'center',
  },
  trackLight: {
    backgroundColor: '#e5e7eb',
  },
  trackDark: {
    backgroundColor: '#2e2e38',
  },
  sliderTrackFill: {
    height: '100%',
    backgroundColor: '#7c3aed',
    borderRadius: 5,
    position: 'absolute',
    left: 0,
  },
  sliderThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    borderWidth: 3,
    borderColor: '#7c3aed',
    position: 'absolute',
    marginLeft: -10,
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  ticksContainer: {
    flexDirection: 'row',
    height: 30,
    position: 'relative',
    marginTop: 8,
    backgroundColor: 'transparent',
    marginHorizontal: 48,
  },
  tickTouchable: {
    position: 'absolute',
    alignItems: 'center',
    width: 32,
    marginLeft: -16,
    top: 4,
  },
  tickDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#9ca3af',
    marginBottom: 4,
  },
  tickDotActive: {
    backgroundColor: '#7c3aed',
    transform: [{ scale: 1.5 }],
  },
  tickText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#9ca3af',
  },
  tickTextActive: {
    color: '#7c3aed',
    fontWeight: '700',
  },
  calcContainer: {
    padding: 12,
    borderRadius: 12,
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  calcContainerLight: {
    backgroundColor: '#f3f4f6',
  },
  calcContainerDark: {
    backgroundColor: '#1c1c20',
  },
  calcLabel: {
    fontSize: 13,
    color: '#6b7280',
  },
  calcValue: {
    fontSize: 14,
    fontWeight: '700',
  },
});
