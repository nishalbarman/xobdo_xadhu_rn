import React from 'react';
import { View } from 'react-native';
import { Tabs } from 'expo-router';
import Icon from '../../components/Icon';
import { useTheme } from '../../theme';
import { usePlayer } from '../../context/PlayerContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function TabIcon({ label, color }: { label: string; color: string }) {
  const icons: Record<string, React.ComponentProps<typeof Icon>['name']> = {
    Home: 'home',
    Search: 'search',
    Profile: 'person',
  };
  return <Icon name={icons[label] || 'circle'} size={22} color={color} />;
}

export default function TabsLayout() {
  const { theme } = useTheme();
  const { currentSong } = usePlayer();

  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: theme.accent,
          tabBarInactiveTintColor: theme.tabBarInactive,
          tabBarStyle: {
            backgroundColor: theme.tabBar,
            borderTopColor: theme.border,
            height: insets.bottom + (currentSong ? 50 : 60),
          },
          headerShown: false,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color }) => (
              <TabIcon label="Home" color={color as string} />
            ),
            headerShown: false,
          }}
        />
        <Tabs.Screen
          name="search/index"
          options={{
            title: 'Search',
            tabBarIcon: ({ color }) => (
              <TabIcon label="Search" color={color as string} />
            ),
            headerTitle: 'Search',
          }}
        />
        <Tabs.Screen
          name="profile/index"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color }) => (
              <TabIcon label="Profile" color={color as string} />
            ),
            headerTitle: 'Profile',
          }}
        />
      </Tabs>
    </View>
  );
}
