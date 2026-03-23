import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../components/ui/Button';
import { ProgressDots } from '../../components/ui/ProgressDots';
import { useOnboardingStore } from '../../store/onboardingStore';
import { Colors } from '../../constants/colors';

export default function NicknameScreen() {
  const [value, setValue] = useState('');
  const setNickname = useOnboardingStore((s) => s.setNickname);

  const handleNext = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setNickname(trimmed);
    router.push('/onboarding/concerns');
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <ProgressDots total={3} current={0} />
        </View>

        <View style={styles.content}>
          <Text style={styles.question}>なんて呼べばいい？</Text>
          <Text style={styles.subtext}>ニックネームで大丈夫だよ</Text>

          <TextInput
            style={styles.input}
            value={value}
            onChangeText={setValue}
            placeholder="ニックネーム"
            placeholderTextColor={Colors.textMuted}
            maxLength={10}
            autoFocus
            returnKeyType="next"
            onSubmitEditing={handleNext}
          />
        </View>

        <View style={styles.footer}>
          <Button
            label="つぎへ"
            onPress={handleNext}
            disabled={!value.trim()}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  header: {
    paddingTop: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 32,
    justifyContent: 'center',
    gap: 12,
  },
  question: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 0.5,
  },
  subtext: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 14,
    fontSize: 18,
    color: Colors.textPrimary,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  footer: {
    paddingHorizontal: 32,
    paddingBottom: 24,
  },
});
