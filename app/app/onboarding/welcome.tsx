import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../components/ui/Button';
import { Colors } from '../../constants/colors';

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* イラストプレースホルダー */}
        <View style={styles.illustration}>
          <Text style={styles.illustrationText}>🌿</Text>
        </View>

        <View style={styles.textBlock}>
          <Text style={styles.appName}>Cocomi</Text>
          <Text style={styles.tagline}>ここに、話せる場所がある</Text>
          <Text style={styles.description}>
            ひとりで抱えなくていい。{'\n'}
            いつでも、あなたの話を聞かせて。
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          label="はじめる"
          onPress={() => router.push('/onboarding/nickname')}
        />
        <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
          <Text style={styles.loginLink}>
            すでにアカウントをお持ちの方は <Text style={styles.loginLinkBold}>ログイン</Text>
          </Text>
        </TouchableOpacity>
        <Text style={styles.disclaimer}>
          ※ このアプリは医療サービスの代替ではありません
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 40,
  },
  illustration: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationText: {
    fontSize: 72,
  },
  textBlock: {
    alignItems: 'center',
    gap: 8,
  },
  appName: {
    fontSize: 40,
    fontWeight: '700',
    color: Colors.primaryDark,
    letterSpacing: 2,
  },
  tagline: {
    fontSize: 17,
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
  description: {
    fontSize: 15,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 24,
    marginTop: 8,
  },
  footer: {
    paddingHorizontal: 32,
    paddingBottom: 24,
    gap: 16,
    alignItems: 'center',
  },
  loginLink: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  loginLinkBold: {
    color: Colors.primary,
    fontWeight: '600',
  },
  disclaimer: {
    fontSize: 11,
    color: Colors.textMuted,
    textAlign: 'center',
  },
});
