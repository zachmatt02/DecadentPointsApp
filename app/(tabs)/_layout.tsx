import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router';
import React from 'react';
import { View as RNView, Text as RNText } from 'react-native';

import { useClientOnlyValue } from '@/components/useClientOnlyValue';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { usePoints } from '@/db/points';

// You can explore the built-in icon families and icons on the web at https://icons.expo.fyi/
function TabBarIcon(props: {
  name: React.ComponentProps<typeof FontAwesome>['name'];
  color: string;
}) {
  return <FontAwesome size={28} style={{ marginBottom: -3 }} {...props} />;
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { points } = usePoints();
  const isDark = colorScheme === 'dark';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        // Disable the static render of the header on web
        // to prevent a hydration error in React Navigation v6.
        headerShown: useClientOnlyValue(false, true),
        headerTitleAlign: 'center',
        headerStyle: {
          height: 70,
          borderBottomWidth: 1,
          borderBottomColor: isDark ? '#2e2e38' : '#e5e7eb',
        },
        headerTitleStyle: {
          fontSize: 28,
          fontWeight: '900',
          color: isDark ? '#ffffff' : '#111827',
        },
        headerTitle: `Decadent Points: ${points !== null ? points : ''}`,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Spending Points',
          tabBarIcon: ({ color }) => <TabBarIcon name="minus" color={color} />,
        }}
      />
      <Tabs.Screen
        name="two"
        options={{
          title: 'Gaining Points',
          tabBarIcon: ({ color }) => <TabBarIcon name="plus" color={color} />,
        }}
      />
    </Tabs>
  );
}
