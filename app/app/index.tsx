import { useEffect } from 'react';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, ActivityIndicator } from 'react-native';
import { Colors } from '../constants/colors';
import { useAuthStore } from '../store/authStore';
import { supabase } from '../lib/supabase';

export default function Index() {
  const { session, isInitialized } = useAuthStore();

  useEffect(() => {
    if (!isInitialized) return;

    (async () => {
      if (session) {
        // セッションあり: プロフィール存在確認
        const { data: profile } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', session.user.id)
          .maybeSingle();

        if (profile) {
          router.replace('/(main)/chat');
        } else {
          router.replace('/(auth)/register');
        }
      } else {
        // セッションなし: オンボーディング完了済みかチェック
        const completed = await AsyncStorage.getItem('onboarding_completed');
        if (completed === 'true') {
          router.replace('/(auth)/login');
        } else {
          router.replace('/onboarding/welcome');
        }
      }
    })();
  }, [isInitialized, session]);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={Colors.primary} />
    </View>
  );
}
