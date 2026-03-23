import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Button } from '../../components/ui/Button';
import { useOnboardingStore } from '../../store/onboardingStore';
import { useAuthStore } from '../../store/authStore';
import { Colors } from '../../constants/colors';

const BACKEND_URL = (Constants.expoConfig?.extra?.backendUrl as string) ?? 'http://localhost:3000';

export default function CompleteProfileScreen() {
  const [loading, setLoading] = useState(false);
  const { nickname, concerns, reset } = useOnboardingStore();
  const { session } = useAuthStore();

  const handleComplete = async () => {
    if (!session) {
      router.replace('/(auth)/login');
      return;
    }
    setLoading(true);
    try {
      // プロフィール作成
      const googleName =
        session.user?.user_metadata?.full_name ||
        session.user?.user_metadata?.name;
      const profileRes = await fetch(`${BACKEND_URL}/api/users/profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          display_name: nickname || googleName || 'ユーザー',
          concerns,
        }),
      });
      if (!profileRes.ok) {
        throw new Error('プロフィールの作成に失敗しました');
      }

      // 匿名セッションの引き継ぎ
      const pendingSessionId = await AsyncStorage.getItem('pending_session_id');
      if (pendingSessionId) {
        await fetch(`${BACKEND_URL}/api/users/migrate-session`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ pendingSessionId }),
        });
        await AsyncStorage.removeItem('pending_session_id');
      }

      await AsyncStorage.setItem('onboarding_completed', 'true');
      reset();
      router.replace('/(main)/chat');
    } catch (err) {
      Alert.alert('エラー', err instanceof Error ? err.message : '不明なエラーが発生しました');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>もう少しで完了です</Text>
        <Text style={styles.description}>
          アカウントの準備ができました。{'\n'}
          これまでの会話履歴も引き継がれます。
        </Text>
        <Text style={styles.note}>
          ✓ 会話履歴が保存されます{'\n'}
          ✓ どこからでも続けられます{'\n'}
          ✓ 情報は安全に保護されます
        </Text>
      </View>

      <View style={styles.footer}>
        <Button
          label="続ける"
          onPress={handleComplete}
          loading={loading}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: {
    flex: 1,
    paddingHorizontal: 32,
    justifyContent: 'center',
    gap: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  description: {
    fontSize: 16,
    color: Colors.textSecondary,
    lineHeight: 26,
  },
  note: {
    fontSize: 14,
    color: Colors.textMuted,
    lineHeight: 24,
    backgroundColor: Colors.surfaceElevated,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  footer: {
    paddingHorizontal: 32,
    paddingBottom: 24,
    gap: 8,
  },
});
