import React, { useEffect, useRef, useState } from 'react';
import { View, FlatList, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatBubble } from '../../../components/chat/ChatBubble';
import { ChatInput } from '../../../components/chat/ChatInput';
import { TypingIndicator } from '../../../components/chat/TypingIndicator';
import { CrisisCard } from '../../../components/chat/CrisisCard';
import { useSession } from '../../../hooks/useSession';
import { supabase } from '../../../lib/supabase';
import { Colors } from '../../../constants/colors';

const SESSION_ID = 'main-' + Math.random().toString(36).slice(2);

export default function ChatScreen() {
  const { messages, isLoading, sendMessage } = useSession();
  const listRef = useRef<FlatList>(null);
  const [userNickname, setUserNickname] = useState('');

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        const googleName =
          data.user.user_metadata?.full_name ||
          data.user.user_metadata?.name;
        supabase
          .from('profiles')
          .select('display_name')
          .eq('id', data.user.id)
          .maybeSingle()
          .then(({ data: profile }) => {
            const name = profile?.display_name;
            setUserNickname(
              name && name !== 'ユーザー' ? name : googleName || name || ''
            );
          });
      }
    });
  }, []);

  useEffect(() => {
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages]);

  const handleSend = async (content: string) => {
    const { data } = await supabase.auth.getSession();
    sendMessage(content, {
      sessionId: SESSION_ID,
      nickname: userNickname || 'あなた',
      concerns: [],
      accessToken: data.session?.access_token,
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Cocomi</Text>
        {userNickname ? (
          <Text style={styles.headerSub}>{userNickname}さん、こんにちは</Text>
        ) : null}
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View>
            <ChatBubble role={item.role} content={item.content} />
            {item.isCrisis && <CrisisCard />}
          </View>
        )}
        ListFooterComponent={isLoading ? <TypingIndicator /> : null}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>今日はどんなことを話したい？</Text>
            </View>
          ) : null
        }
      />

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
  headerSub: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  list: { flex: 1 },
  listContent: {
    paddingTop: 16,
    paddingBottom: 8,
    flexGrow: 1,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.textMuted,
  },
});
