import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View as RNView, ScrollView, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';

// Import our points context hook
import { usePoints } from '@/db/points';

// Import our themed text and views (respects light/dark modes automatically)
import { Text, View } from '@/components/Themed';

const EARNING_ACTIVITIES = [
  { id: 'coding', name: 'Coding', emoji: '💻', baseCost: 15 },
  { id: 'studying', name: 'Studying', emoji: '📚', baseCost: 15 },
  { id: 'exercising', name: 'Exercising', emoji: '🏋️', baseCost: 20 },
  { id: 'reading', name: 'Reading', emoji: '📖', baseCost: 10 },
];

export default function GainingPointsScreen() {
  const { points, updatePoints } = usePoints();
  const colorScheme = useColorScheme() ?? 'light';
  const isDark = colorScheme === 'dark';

  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSelectActivity = (activityId: string) => {
    router.push({
      pathname: '/modal',
      params: { activityId }
    });
  };

  const handleTopUp = async () => {
    try {
      await updatePoints(100);
      setMessage({
        type: 'success',
        text: 'Points balance reset to 100!',
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text: 'Failed to reset points balance.',
      });
    }
  };

  // Clear message after 4 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  if (points === null) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#7c3aed" />
        <Text style={styles.loadingText}>Loading balance...</Text>
      </View>
    );
  }

  // Theme-dependent styles
  const themeStyles = {
    title: {
      color: isDark ? '#ffffff' : '#111827',
    },
    subtitle: {
      color: isDark ? '#9ca3af' : '#4b5563',
    },
    sectionTitle: {
      color: isDark ? '#ffffff' : '#111827',
    },
    gridCard: {
      backgroundColor: isDark ? '#1e1e24' : '#ffffff',
      borderColor: isDark ? '#2e2e38' : '#e5e7eb',
    },
    gridName: {
      color: isDark ? '#ffffff' : '#111827',
    },
    gridCost: {
      color: isDark ? '#9ca3af' : '#6b7280',
    },
    messageText: {
      color: message?.type === 'success'
        ? (isDark ? '#34d399' : '#065f46')
        : (isDark ? '#f87171' : '#991b1b'),
    },
    topUpButtonText: {
      color: isDark ? '#9ca3af' : '#6b7280',
    }
  };

  return (
    <ScrollView style={styles.outerContainer} contentContainerStyle={styles.contentContainer}>
      {/* HEADER SECTION */}
      <RNView style={styles.header}>
        <Text style={[styles.title, themeStyles.title]}>Gaining Points</Text>
        <Text style={[styles.subtitle, themeStyles.subtitle]}>
          Select an activity to customize options and earn points.
        </Text>
      </RNView>

      {/* SUCCESS / ERROR ALERTS */}
      {message && (
        <RNView style={[
          styles.messageBanner,
          message.type === 'success' ? styles.successBanner : styles.errorBanner
        ]}>
          <Text style={[styles.messageText, themeStyles.messageText]}>{message.text}</Text>
        </RNView>
      )}

      {/* 2X2 SQUARE FORMATION ACTIVITIES GRID */}
      <Text style={[styles.sectionTitle, themeStyles.sectionTitle]}>Activities</Text>
      <RNView style={styles.grid}>
        <RNView style={styles.gridRow}>
          {EARNING_ACTIVITIES.slice(0, 2).map((activity) => (
            <TouchableOpacity
              key={activity.id}
              style={[styles.gridCard, themeStyles.gridCard]}
              onPress={() => handleSelectActivity(activity.id)}
              activeOpacity={0.7}
            >
              <Text style={styles.gridEmoji}>{activity.emoji}</Text>
              <Text style={[styles.gridName, themeStyles.gridName]}>{activity.name}</Text>
              <Text style={[styles.gridCost, themeStyles.gridCost]}>{activity.baseCost} pts base</Text>
            </TouchableOpacity>
          ))}
        </RNView>
        <RNView style={styles.gridRow}>
          {EARNING_ACTIVITIES.slice(2, 4).map((activity) => (
            <TouchableOpacity
              key={activity.id}
              style={[styles.gridCard, themeStyles.gridCard]}
              onPress={() => handleSelectActivity(activity.id)}
              activeOpacity={0.7}
            >
              <Text style={styles.gridEmoji}>{activity.emoji}</Text>
              <Text style={[styles.gridName, themeStyles.gridName]}>{activity.name}</Text>
              <Text style={[styles.gridCost, themeStyles.gridCost]}>{activity.baseCost} pts base</Text>
            </TouchableOpacity>
          ))}
        </RNView>
      </RNView>

      {/* RESET UTILITY */}
      <RNView style={styles.footerContainer}>
        <TouchableOpacity style={styles.topUpButton} onPress={handleTopUp} activeOpacity={0.7}>
          <Text style={[styles.topUpButtonText, themeStyles.topUpButtonText]}>
            🔄 Reset Balance to 100 pts
          </Text>
        </TouchableOpacity>
      </RNView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#6b7280',
  },
  header: {
    marginBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  messageBanner: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
  },
  successBanner: {
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderColor: '#10b981',
  },
  errorBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderColor: '#ef4444',
  },
  messageText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  grid: {
    gap: 14,
    marginBottom: 24,
    backgroundColor: 'transparent',
  },
  gridRow: {
    flexDirection: 'row',
    gap: 14,
    backgroundColor: 'transparent',
  },
  gridCard: {
    flex: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    aspectRatio: 1.15,
  },
  gridEmoji: {
    fontSize: 34,
    marginBottom: 8,
  },
  gridName: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  gridCost: {
    fontSize: 12,
    marginTop: 4,
  },
  footerContainer: {
    alignItems: 'center',
    marginTop: 20,
    backgroundColor: 'transparent',
  },
  topUpButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(156, 163, 175, 0.2)',
    backgroundColor: 'transparent',
  },
  topUpButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
