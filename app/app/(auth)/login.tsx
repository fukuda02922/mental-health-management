import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { Button } from '../../components/ui/Button';
import { supabase } from '../../lib/supabase';
import { Colors } from '../../constants/colors';

if (Platform.OS !== 'web') {
  WebBrowser.maybeCompleteAuthSession();
}

function translateAuthError(message: string): string {
  if (message.includes('Invalid login credentials')) return 'メールアドレスまたはパスワードが正しくありません';
  if (message.includes('Email not confirmed')) return 'メールアドレスが確認されていません。確認メールをご確認ください';
  if (message.includes('Too many requests') || message.includes('over_email_send_rate_limit')) return 'しばらくしてからもう一度お試しください';
  if (message.includes('User already registered')) return 'このメールアドレスはすでに登録されています';
  if (message.includes('Password should be at least')) return 'パスワードは6文字以上で設定してください';
  return message;
}

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleEmailLogin = async () => {
    setErrorMsg('');
    if (!email || !password) {
      setErrorMsg('メールアドレスとパスワードを入力してください');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.replace('/');
    } catch (err) {
      setErrorMsg(err instanceof Error ? translateAuthError(err.message) : '不明なエラーが発生しました');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      if (Platform.OS === 'web') {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: window.location.origin + '/callback' },
        });
        if (error) throw error;
      } else {
        const redirectUri = Linking.createURL('auth/callback');
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: redirectUri },
        });
        if (error) throw error;
        if (data?.url) {
          await WebBrowser.openAuthSessionAsync(data.url, redirectUri);
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? translateAuthError(err.message) : '不明なエラーが発生しました');
    }
  };

  const handleAppleSignIn = async () => {
    if (Platform.OS !== 'ios') return;
    try {
      // expo-apple-authenticationはiOSのみ対応
      // AppleAuthentication.signInAsync は実機のみ動作
      const AppleAuthentication = await import('expo-apple-authentication');
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        ],
      });
      if (!credential.identityToken) throw new Error('Identity tokenが取得できませんでした');
      const { error } = await supabase.auth.signInWithIdToken({
        provider: 'apple',
        token: credential.identityToken,
      });
      if (error) throw error;
      router.replace('/');
    } catch (err: unknown) {
      if (err instanceof Error && 'code' in err && (err as { code: string }).code === 'ERR_REQUEST_CANCELED') return;
      setErrorMsg(err instanceof Error ? translateAuthError(err.message) : '不明なエラーが発生しました');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* ヘッダー */}
          <View style={styles.header}>
            <Text style={styles.appName}>Cocomi</Text>
            <Text style={styles.subtitle}>おかえりなさい</Text>
          </View>

          {/* フォーム */}
          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="メールアドレス"
              placeholderTextColor={Colors.textMuted}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
            <TextInput
              style={styles.input}
              placeholder="パスワード"
              placeholderTextColor={Colors.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
            />
            <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')}>
              <Text style={styles.forgotText}>パスワードを忘れた方はこちら</Text>
            </TouchableOpacity>
          </View>

          {/* エラーメッセージ */}
          {errorMsg ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          ) : null}

          {/* ボタン */}
          <View style={styles.buttons}>
            <Button label="ログイン" onPress={handleEmailLogin} loading={loading} />

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>または</Text>
              <View style={styles.dividerLine} />
            </View>

            <Button
              label="Googleでログイン"
              variant="secondary"
              onPress={handleGoogleSignIn}
            />
            {Platform.OS === 'ios' && (
              <Button
                label="Appleでサインイン"
                variant="secondary"
                onPress={handleAppleSignIn}
              />
            )}
          </View>

          {/* フッター */}
          <TouchableOpacity
            style={styles.footer}
            onPress={() => router.push('/onboarding/welcome')}
          >
            <Text style={styles.footerText}>
              アカウントがない方は <Text style={styles.footerLink}>はじめる</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 32,
    paddingBottom: 32,
    justifyContent: 'center',
    gap: 24,
  },
  header: { alignItems: 'center', gap: 8, paddingTop: 16 },
  appName: {
    fontSize: 36,
    fontWeight: '700',
    color: Colors.primaryDark,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  form: { gap: 12 },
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
  forgotText: {
    fontSize: 13,
    color: Colors.primary,
    textAlign: 'right',
    marginTop: 4,
  },
  buttons: { gap: 12 },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 4,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: { fontSize: 13, color: Colors.textMuted },
  footer: { alignItems: 'center', paddingTop: 8 },
  footerText: { fontSize: 14, color: Colors.textSecondary },
  footerLink: { color: Colors.primary, fontWeight: '600' },
  errorBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    padding: 12,
  },
  errorText: { fontSize: 13, color: '#DC2626', textAlign: 'center' },
});
