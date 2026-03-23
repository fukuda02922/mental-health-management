import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TextInput, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';
import { Colors } from '../../constants/colors';

// OAuthリダイレクトのブラウザセッションを完了させる
WebBrowser.maybeCompleteAuthSession();

export default function CallbackScreen() {
  const params = useLocalSearchParams<{ type?: string; code?: string }>();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const isRecovery = params.type === 'recovery';

  useEffect(() => {
    if (!isRecovery) {
      // OAuth成功: onAuthStateChange が session を設定するので index に飛ばす
      router.replace('/');
    }
  }, [isRecovery]);

  const handlePasswordUpdate = async () => {
    if (!newPassword || !confirmPassword) {
      Alert.alert('入力エラー', '新しいパスワードを入力してください');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('入力エラー', 'パスワードが一致しません');
      return;
    }
    if (newPassword.length < 8) {
      Alert.alert('入力エラー', 'パスワードは8文字以上で設定してください');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      Alert.alert('完了', 'パスワードを更新しました', [
        { text: 'OK', onPress: () => router.replace('/') },
      ]);
    } catch (err) {
      Alert.alert('エラー', err instanceof Error ? err.message : '不明なエラーが発生しました');
    } finally {
      setLoading(false);
    }
  };

  if (!isRecovery) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>新しいパスワードを設定</Text>
        <TextInput
          style={styles.input}
          placeholder="新しいパスワード（8文字以上）"
          placeholderTextColor={Colors.textMuted}
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry
          autoComplete="password-new"
        />
        <TextInput
          style={styles.input}
          placeholder="パスワード（確認）"
          placeholderTextColor={Colors.textMuted}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          autoComplete="password-new"
        />
        <Button label="パスワードを更新する" onPress={handlePasswordUpdate} loading={loading} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
  content: {
    flex: 1,
    paddingHorizontal: 32,
    justifyContent: 'center',
    gap: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.textPrimary,
  },
});
