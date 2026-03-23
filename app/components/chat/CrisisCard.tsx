import React from 'react';
import { View, Text, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';

export function CrisisCard() {
  const callHotline = (number: string) => {
    Linking.openURL(`tel:${number}`);
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.message}>
          話してくれてありがとう。一人で抱えないでほしいから、専門の人に話せる場所を伝えるね。
        </Text>
        <View style={styles.hotlines}>
          <TouchableOpacity
            style={styles.hotlineItem}
            onPress={() => callHotline('0120279338')}
            activeOpacity={0.7}
          >
            <Text style={styles.hotlineName}>よりそいホットライン</Text>
            <Text style={styles.hotlineNumber}>0120-279-338</Text>
            <Text style={styles.hotlineNote}>24時間・無料</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity
            style={styles.hotlineItem}
            onPress={() => callHotline('0120783556')}
            activeOpacity={0.7}
          >
            <Text style={styles.hotlineName}>いのちの電話</Text>
            <Text style={styles.hotlineNumber}>0120-783-556</Text>
            <Text style={styles.hotlineNote}>毎日16時〜21時・無料</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  card: {
    backgroundColor: Colors.crisisBackground,
    borderLeftWidth: 3,
    borderLeftColor: Colors.crisisBorder,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  message: {
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textPrimary,
  },
  hotlines: {
    gap: 0,
  },
  hotlineItem: {
    paddingVertical: 10,
    gap: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.crisisBorder,
    opacity: 0.3,
  },
  hotlineName: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  hotlineNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.crisisText,
    letterSpacing: 0.5,
  },
  hotlineNote: {
    fontSize: 12,
    color: Colors.textMuted,
  },
});
