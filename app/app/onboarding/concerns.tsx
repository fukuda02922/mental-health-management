import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../components/ui/Button';
import { ProgressDots } from '../../components/ui/ProgressDots';
import { ConcernChip } from '../../components/onboarding/ConcernChip';
import { useOnboardingStore } from '../../store/onboardingStore';
import { CONCERN_OPTIONS } from '../../constants/concerns';
import { Colors } from '../../constants/colors';

export default function ConcernsScreen() {
  const { concerns, toggleConcern } = useOnboardingStore();

  const handleNext = () => {
    router.push('/onboarding/first-chat');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <ProgressDots total={3} current={1} />
      </View>

      <View style={styles.titleBlock}>
        <Text style={styles.question}>最近気になっていることは？</Text>
        <Text style={styles.subtext}>いくつでも選んでね</Text>
      </View>

      <FlatList
        data={CONCERN_OPTIONS}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ConcernChip
            emoji={item.emoji}
            label={item.label}
            selected={concerns.includes(item.id)}
            onPress={() => toggleConcern(item.id)}
          />
        )}
      />

      <View style={styles.footer}>
        <TouchableOpacity onPress={handleNext}>
          <Text style={styles.skipText}>まだわからない</Text>
        </TouchableOpacity>
        <Button label="はなそう" onPress={handleNext} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingTop: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  titleBlock: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 8,
    gap: 4,
  },
  question: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  subtext: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  footer: {
    paddingHorizontal: 32,
    paddingBottom: 24,
    gap: 12,
    alignItems: 'center',
  },
  skipText: {
    fontSize: 14,
    color: Colors.textMuted,
    textDecorationLine: 'underline',
  },
});
