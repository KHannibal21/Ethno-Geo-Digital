// app/(tabs)/chat.tsx
// Экран чата с ИИ-гидом (Gemini) – улучшенный UI, анимации, кнопка очистки, плавная прокрутка

import { IconSymbol } from '@/components/ui/icon-symbol';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { sendMessageToGemini, type ChatMessage } from '@/services/gemini';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
    Easing,
    FlatList,
    Keyboard,
    KeyboardAvoidingView,
    ListRenderItemInfo,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const WELCOME_MESSAGE: ChatMessage = {
  role: 'assistant',
  content: 'Сәлем! Мен Жангелдин ауданының киелі орындары мен топонимдері жайлы ИИ-гид. Тасмола, Қандысай, Шағала, Милісай – кез келген жер туралы сұраңыз.',
};

// Анимированная индикация "печатает" – пульсирующие кружочки
const TypingIndicator = () => {
  const [dot1] = useState(new Animated.Value(0));
  const [dot2] = useState(new Animated.Value(0));
  const [dot3] = useState(new Animated.Value(0));

  useEffect(() => {
    const animate = (value: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(value, {
            toValue: 1,
            duration: 400,
            delay,
            easing: Easing.ease,
            useNativeDriver: true,
          }),
          Animated.timing(value, {
            toValue: 0,
            duration: 400,
            easing: Easing.ease,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };
    animate(dot1, 0);
    animate(dot2, 200);
    animate(dot3, 400);
  }, []);

  const opacity1 = dot1.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] });
  const opacity2 = dot2.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] });
  const opacity3 = dot3.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] });

  return (
    <View style={styles.typingContainer}>
      <View style={styles.typingBubble}>
        <Animated.View style={[styles.typingDot, { opacity: opacity1 }]} />
        <Animated.View style={[styles.typingDot, { opacity: opacity2 }]} />
        <Animated.View style={[styles.typingDot, { opacity: opacity3 }]} />
      </View>
    </View>
  );
};

// Индикатор "думает" – крутящийся кружок с текстом
const ThinkingIndicator = () => {
  const spinValue = useState(new Animated.Value(0))[0];

  useEffect(() => {
    Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.thinkingContainer}>
      <Animated.View style={[styles.thinkingSpinner, { transform: [{ rotate: spin }] }]}>
        <ActivityIndicator size="small" color="#9B59B6" />
      </Animated.View>
      <Text style={[styles.thinkingText, { color: '#9B59B6' }]}>Ойлауда...</Text>
    </View>
  );
};

export default function ChatScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const flatListRef = useRef<FlatList>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [currentAssistantResponse, setCurrentAssistantResponse] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  const scrollToBottom = (animated = true) => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated });
    }, 30);
  };

  const handleInputFocus = () => {
    scrollToBottom(true);
  };

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      scrollToBottom(true);
    });
    return () => {
      keyboardDidShowListener.remove();
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking, isTyping]);

  const clearHistory = () => {
    Alert.alert(
      'Сұхбатты тазалау',
      'Барлық хабарламалар жойылады. Жалғастырғыңыз келе ме?',
      [
        { text: 'Болдырмау', style: 'cancel' },
        {
          text: 'Тазалау',
          style: 'destructive',
          onPress: () => {
            setMessages([WELCOME_MESSAGE]);
            if (isTyping) {
              setIsTyping(false);
              setCurrentAssistantResponse('');
            }
            if (isThinking) setIsThinking(false);
          },
        },
      ]
    );
  };

  const simulateTypingEffect = async (fullText: string) => {
    setCurrentAssistantResponse('');
    setIsTyping(true);
    const chars = fullText.split('');
    for (let i = 0; i < chars.length; i++) {
      setCurrentAssistantResponse(prev => prev + chars[i]);
      await new Promise(resolve => setTimeout(resolve, 45));
      scrollToBottom(false);
    }
    setMessages(prev => [...prev, { role: 'assistant', content: fullText }]);
    setCurrentAssistantResponse('');
    setIsTyping(false);
    scrollToBottom(true);
  };

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text || isThinking || isTyping) return;

    const userMessage: ChatMessage = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    Keyboard.dismiss();

    setIsThinking(true);
    const history = [...messages, userMessage];
    try {
      const reply = await sendMessageToGemini(history);
      await new Promise(resolve => setTimeout(resolve, 1200));
      setIsThinking(false);
      await simulateTypingEffect(reply);
    } catch (error) {
      console.error(error);
      setIsThinking(false);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Кешіріңіз, қате орын алды. Қайталап көріңіз.' }]);
    }
  };

  const renderMessage = ({ item }: ListRenderItemInfo<ChatMessage>) => {
    const isUser = item.role === 'user';
    return (
      <Animated.View style={{ opacity: fadeAnim }}>
        <View style={[styles.messageRow, isUser ? styles.userRow : styles.assistantRow]}>
          {!isUser && (
            <View style={[styles.avatar, { backgroundColor: colors.tint + '20' }]}>
              <IconSymbol name="message.fill" size={18} color={colors.tint} />
            </View>
          )}
          <View
            style={[
              styles.bubble,
              isUser
                ? [styles.userBubble, { backgroundColor: colors.tint }]
                : [styles.assistantBubble, { backgroundColor: colors.card }],
            ]}
          >
            <Text style={[styles.messageText, { color: isUser ? '#fff' : colors.text }]}>
              {item.content}
            </Text>
          </View>
          {isUser && (
            <View style={styles.userAvatar}>
              <IconSymbol name="house.fill" size={18} color={colors.icon} />
            </View>
          )}
        </View>
      </Animated.View>
    );
  };

  const renderTypingMessage = () => {
    if (!isTyping && currentAssistantResponse === '') return null;
    return (
      <View style={[styles.messageRow, styles.assistantRow]}>
        <View style={[styles.avatar, { backgroundColor: colors.tint + '20' }]}>
          <IconSymbol name="message.fill" size={18} color={colors.tint} />
        </View>
        <View style={[styles.bubble, styles.assistantBubble, { backgroundColor: colors.card }]}>
          <Text style={[styles.messageText, { color: colors.text }]}>
            {currentAssistantResponse}
            {isTyping && <Text style={styles.cursor}>|</Text>}
          </Text>
        </View>
      </View>
    );
  };

  const renderThinking = () => {
    if (!isThinking) return null;
    return (
      <View style={[styles.messageRow, styles.assistantRow]}>
        <View style={[styles.avatar, { backgroundColor: colors.tint + '20' }]}>
          <IconSymbol name="message.fill" size={18} color={colors.tint} />
        </View>
        <View style={[styles.bubble, styles.assistantBubble, { backgroundColor: colors.card }]}>
          <ThinkingIndicator />
        </View>
      </View>
    );
  };

  const renderFooter = () => {
    if (isThinking) return renderThinking();
    if (isTyping || currentAssistantResponse) return renderTypingMessage();
    return null;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View style={styles.flex}>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={styles.headerLeft}>
              <IconSymbol name="message.fill" size={24} color={colors.tint} />
            </View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Сұхбат AI – Гид</Text>
            <TouchableOpacity onPress={clearHistory} style={styles.clearButton} disabled={isThinking || isTyping}>
              <IconSymbol name="trash" size={22} color={isThinking || isTyping ? colors.icon : colors.tint} />
            </TouchableOpacity>
          </View>

          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(_, index) => index.toString()}
            renderItem={renderMessage}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={renderFooter}
            onLayout={() => scrollToBottom(false)}
            maintainVisibleContentPosition={{
              minIndexForVisible: 0,
            }}
          />

          <View style={[styles.inputContainer, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
            <View style={[styles.inputWrapper, { backgroundColor: colors.card, ...Shadows.small }]}>
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="Сұрағыңызды қазақша жазыңыз..."
                placeholderTextColor={colors.icon}
                value={inputText}
                onChangeText={setInputText}
                multiline
                maxLength={1000}
                editable={!isThinking && !isTyping}
                onFocus={handleInputFocus}
              />
              <TouchableOpacity
                style={[
                  styles.sendButton,
                  (!inputText.trim() || isThinking || isTyping) && styles.sendButtonDisabled,
                ]}
                onPress={handleSend}
                disabled={!inputText.trim() || isThinking || isTyping}
                activeOpacity={0.7}
              >
                <IconSymbol name="paperplane.fill" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  headerLeft: { width: 40, alignItems: 'flex-start' },
  headerTitle: { ...Typography.heading2, fontSize: 18, textAlign: 'center', flex: 1 },
  clearButton: { width: 40, alignItems: 'flex-end', padding: 4 },
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
    flexGrow: 1,
    paddingBottom: Spacing.md,
  },
  messageRow: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm },
  userRow: { justifyContent: 'flex-end' },
  assistantRow: { justifyContent: 'flex-start' },
  avatar: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  userAvatar: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  bubble: { maxWidth: '80%', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.lg },
  userBubble: { borderBottomRightRadius: BorderRadius.sm },
  assistantBubble: { borderBottomLeftRadius: BorderRadius.sm },
  messageText: { ...Typography.body, fontSize: 16, lineHeight: 22 },
  cursor: { opacity: 0.8, fontWeight: '300' },
  typingContainer: { flexDirection: 'row', alignItems: 'center', marginLeft: Spacing.sm },
  typingBubble: { flexDirection: 'row', backgroundColor: 'transparent', paddingHorizontal: Spacing.sm, paddingVertical: Spacing.sm, gap: 4 },
  typingDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#9B59B6', marginHorizontal: 2 },
  thinkingContainer: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs },
  thinkingSpinner: { width: 20, height: 20, justifyContent: 'center', alignItems: 'center' },
  thinkingText: { ...Typography.bodySmall, fontStyle: 'italic' },
  inputContainer: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    marginBottom: Platform.OS === 'ios' ? Spacing.sm : Spacing.xs + 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.md,
    paddingVertical: Platform.OS === 'ios' ? Spacing.sm : Spacing.xs,
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    ...Typography.body,
    maxHeight: 100,
    paddingVertical: Platform.OS === 'ios' ? Spacing.sm : Spacing.xs,
    marginVertical: Platform.OS === 'ios' ? Spacing.sm : Spacing.xs,
  },
  sendButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#3498DB', justifyContent: 'center', alignItems: 'center' },
  sendButtonDisabled: { backgroundColor: '#A0C4E2', opacity: 0.6 },
});