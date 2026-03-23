import { Tabs } from 'expo-router';
import { Colors } from '../../constants/colors';

export default function MainLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
        },
      }}
    >
      <Tabs.Screen
        name="chat"
        options={{ title: '話す', tabBarLabel: '話す' }}
      />
    </Tabs>
  );
}
