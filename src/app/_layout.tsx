import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SafeNestProvider, useSafeNest } from '@/context/SafeNestContext';

SplashScreen.preventAutoHideAsync().catch(() => {});

function SafeNestTabs() {
  const { isReady, palette, settings } = useSafeNest();

  useEffect(() => {
    if (isReady) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [isReady]);

  return (
    <>
      <StatusBar style={settings.themeMode === 'dark' ? 'light' : 'dark'} />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: palette.primary,
          tabBarInactiveTintColor: palette.inkSubtle,
          tabBarStyle: {
            backgroundColor: palette.tabBg,
            borderTopColor: palette.border,
            borderTopWidth: 1,
            height: Platform.OS === 'ios' ? 84 : 66,
            paddingTop: 8,
            paddingBottom: Platform.OS === 'ios' ? 24 : 10,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '700',
          },
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Checklist',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? 'shield-checkmark' : 'shield-checkmark-outline'}
                size={22}
                color={typeof color === 'string' ? color : palette.primary}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="history"
          options={{
            title: 'History',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? 'time' : 'time-outline'}
                size={22}
                color={typeof color === 'string' ? color : palette.primary}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: 'Settings',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? 'options' : 'options-outline'}
                size={22}
                color={typeof color === 'string' ? color : palette.primary}
              />
            ),
          }}
        />
      </Tabs>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SafeNestProvider>
        <SafeNestTabs />
      </SafeNestProvider>
    </SafeAreaProvider>
  );
}
