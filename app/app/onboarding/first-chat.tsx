import React, { useEffect, useRef, useState } from 'react';
import { View, FlatList, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChatBubble } from '../../components/chat/ChatBubble';
import { ChatInput } from '../../components/chat/ChatInput';
import { TypingIndicator } from '../../components/chat/TypingIndicator';
import { CrisisCard } from '../../components/chat/CrisisCard';
import { useSession } from '../../hooks/useSession';
import { useOnboardingStore } from '../../store/onboardingStore';
import { Colors } from '../../constants/colors';

// オンボーディングセッション用UUID（登録後にリンク可能）
function generateUUID(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
const SESSION_ID = generateUUID();

export default function FirstChatScreen() {
  const { nickname, concerns } = useOnboardingStore();
  const { messages, isLoading, crisisDetected, sendMessage } = useSession();
  const listRef = useRef<FlatList>(null);
  const [started, setStarted] = useState(false);
  const [showRegisterCTA, setShowRegisterCTA] = useState(false);

  // マウント時に最初のAIメッセージを自動送信
  useEffect(() => {
    if (started) return;
    setStarted(true);

    // 最初のメッセージはダミーのユーザー入力として送信（isFirstMessage: trueでAIが文脈に応じた挨拶を返す）
    const greeting = concerns.length > 0
      ? `こんにちは。${concerns.join('、')}のことが気になっています。`
      : 'こんにちは。';

    sendMessage(greeting, {
      sessionId: SESSION_ID,
      nickname,
      concerns,
    });
  }, []);

  // メッセージ数が増えたらCTAを表示（2往復以上）
  useEffect(() => {
    if (messages.length >= 4) {
      setShowRegisterCTA(true);
    }
    // リストを最下部にスクロール
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages]);

  const handleSend = (content: string) => {
    sendMessage(content, {
      sessionId: SESSION_ID,
      nickname,
      concerns,
    });
  };

  const handleRegister = async () => {
    await AsyncStorage.setItem('onboarding_completed', 'true');
    await AsyncStorage.setItem('pending_session_id', SESSION_ID);
    router.push('/(auth)/register');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* ヘッダー */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Cocomi</Text>
      </View>

      {/* メッセージリスト */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        renderItem={({ item, index }) => (
          <View>
            <ChatBubble role={item.role} content={item.content} />
            {item.isCrisis && <CrisisCard />}
          </View>
        )}
        ListFooterComponent={isLoading ? <TypingIndicator /> : null}
      />

      {/* 登録CTA */}
      {showRegisterCTA && !isLoading && (
        <TouchableOpacity style={styles.ctaBanner} onPress={handleRegister} activeOpacity={0.85}>
          <Text style={styles.ctaText}>アカウントを作って続ける →</Text>
          <Text style={styles.ctaSubtext}>会話履歴を保存できるようになります</Text>
        </TouchableOpacity>
      )}

      {/* 入力エリア */}
      <ChatInput onSend={handleSend} disabled={isLoading} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primaryDark,
    letterSpacing: 1,
  },
  list: { flex: 1 },
  listContent: {
    paddingTop: 16,
    paddingBottom: 8,
  },
  ctaBanner: {
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: Colors.primaryLight,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 18,
  },
  ctaText: {
    color: Colors.primaryDark,
    fontWeight: '700',
    fontSize: 15,
  },
  ctaSubtext: {
    color: Colors.primaryDark,
    fontSize: 12,
    opacity: 0.8,
    marginTop: 2,
  },
});
