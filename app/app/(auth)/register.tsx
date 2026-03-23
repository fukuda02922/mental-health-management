import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { Button } from '../../components/ui/Button';
import { useOnboardingStore } from '../../store/onboardingStore';
import { supabase } from '../../lib/supabase';
import { Colors } from '../../constants/colors';

const BACKEND_URL = (Constants.expoConfig?.extra?.backendUrl as string) ?? 'http://localhost:3000';

export default function RegisterScreen() {
  const [loading, setLoading] = useState(false);
  const { nickname, concerns, reset } = useOnboardingStore();

  const handleRegister = async () => {
    setLoading(true);
    try {
      // 匿名認証（メール不要）
      const { data: authData, error: authError } = await supabase.auth.signInAnonymously();
      if (authError) throw authError;

      const session = authData.session;
      if (!session) throw new Error('セッションの取得に失敗しました');

      // プロフィール作成
      const res = await fetch(`${BACKEND_URL}/api/users/profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ display_name: nickname, concerns }),
      });

      if (!res.ok) {
        throw new Error('プロフィールの作成に失敗しました');
      }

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
        <Text style={styles.title}>会話を続けよう</Text>
        <Text style={styles.description}>
          アカウントを作ると、会話履歴が保存され{'\n'}
          どこからでも続けられるようになります。
        </Text>
        <Text style={styles.note}>
          ✓ メールアドレス不要{'\n'}
          ✓ 情報は安全に保護されます{'\n'}
          ✓ いつでも退会可能
        </Text>
      </View>

      <View style={styles.footer}>
        <Button
          label="アカウントを作成する"
          onPress={handleRegister}
          loading={loading}
        />
        <Button
          label="あとで"
          variant="ghost"
          onPress={() => router.replace('/(main)/chat')}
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
