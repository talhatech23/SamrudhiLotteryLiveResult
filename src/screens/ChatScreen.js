import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { AppButton } from "../components";
import { useLanguage } from "../context/LanguageContext";
import { fetchActiveChat } from "../services/chatApi";
import { colors, font, radius, space } from "../utils/theme";
import {
  buildChatCollectionName,
  sendGroupMessage,
  signInChatUser,
  signOutChatUser,
  watchChatUser,
  watchGroupMessages,
} from "../services/chatService";
import { markChatRead } from "../services/chatUnreadStorage";

function formatMessageTime(value) {
  const date = value?.toDate ? value.toDate() : null;
  if (!date) return "";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function AuthForm({ navigation }) {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      await signInChatUser({ email, password });
    } catch (err) {
      setError(err.message || t("chat.loginFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.authBody}>
      <View style={s.authIcon}>
        <Feather name="message-circle" size={26} color={colors.primary} />
      </View>
      <Text style={s.authTitle}>{t("chat.signInTitle")}</Text>
      <Text style={s.authSubtitle}>{t("chat.signInSubtitle")}</Text>

      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder={t("chat.email")}
        placeholderTextColor={colors.placeholder}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        style={s.input}
      />
      <TextInput
        value={password}
        onChangeText={setPassword}
        placeholder={t("chat.password")}
        placeholderTextColor={colors.placeholder}
        secureTextEntry
        style={s.input}
      />

      {!!error && <Text style={s.error}>{error}</Text>}

      <AppButton
        label={loading ? t("chat.signingIn") : t("chat.signIn")}
        icon="log-in"
        disabled={loading}
        onPress={onSubmit}
        style={s.fullButton}
      />
      <AppButton
        label={t("chat.createAccount")}
        icon="user-plus"
        variant="outline"
        onPress={() => navigation.navigate("CreateAccount")}
        style={s.fullButton}
      />
    </View>
  );
}

function MessageRow({ item, mine }) {
  return (
    <View style={[s.messageRow, mine && s.messageRowMine]}>
      <View style={[s.bubble, mine && s.bubbleMine]}>
        {!mine && <Text style={s.messageName}>{item.username || "User"}</Text>}
        <Text style={[s.messageText, mine && s.messageTextMine]}>{item.text}</Text>
        <Text style={[s.messageTime, mine && s.messageTimeMine]}>
          {formatMessageTime(item.createdAt)}
        </Text>
      </View>
    </View>
  );
}

function ChatInfoPanel({ chat }) {
  const { t } = useLanguage();
  if (!chat) return null;

  const title = chat.title || t("chat.title");
  const adminMessage = chat.admin_message || "";
  const detail = [chat.lottery_name, chat.draw_date].filter(Boolean).join(" · ");

  return (
    <View style={s.chatInfoPanel}>
     
        <View style={s.chatHeader}>
          <Pressable
            onPress={signOutChatUser}
            style={s.signOutButton}
            accessibilityRole="button"
            accessibilityLabel={t("chat.signOut")}
          >
            <Feather name="log-out" size={18} color={colors.primary} />
          </Pressable>
        </View>
      
      {!!detail && <Text style={s.chatInfoDetail}>{detail}</Text>}
      <Text style={s.chatInfoTitle}>{title}</Text>
      {!!adminMessage && (
        <Text style={s.adminMessage}>{adminMessage}</Text>
      )}
    </View>
  );
}

function ChatRoom({ user, chat }) {
  const { t } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef(null);
  const collectionName = buildChatCollectionName(chat);

  useEffect(() => {
    const unsubscribe = watchGroupMessages(
      collectionName,
      (items) => {
        setMessages(items);
        setLoading(false);
        const latest = items[items.length - 1];
        if (latest) markChatRead(collectionName, latest.id);
        requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
      },
      () => {
        setError(t("chat.loadFailed"));
        setLoading(false);
      },
    );
    return unsubscribe;
  }, [collectionName, t]);

  const onSend = async () => {
    if (!message.trim() || sending) return;
    const body = message;
    setMessage("");
    setSending(true);
    try {
      await sendGroupMessage(user, body, collectionName);
    } catch {
      setMessage(body);
      setError(t("chat.sendFailed"));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {!loading && <ChatInfoPanel chat={chat} />}
      {loading ? (
        <View style={s.center}>
          <ActivityIndicator color={colors.primary} />
          <Text style={s.centerText}>{t("chat.loadingMessages")}</Text>
        </View>
      ) : (
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MessageRow item={item} mine={item.uid === user.uid} />
          )}
          contentContainerStyle={s.messageList}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        />
      )}

      {!!error && <Text style={s.inlineError}>{error}</Text>}

      <View style={s.composer}>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder={t("chat.messagePlaceholder")}
          placeholderTextColor={colors.placeholder}
          multiline
          style={s.messageInput}
        />
        <Pressable
          onPress={onSend}
          disabled={!message.trim() || sending}
          style={({ pressed }) => [
            s.sendButton,
            pressed && s.sendButtonPressed,
            (!message.trim() || sending) && s.sendButtonDisabled,
          ]}
          accessibilityRole="button"
          accessibilityLabel={t("chat.send")}
        >
          <Feather name="send" size={18} color={colors.white} />
        </Pressable>
      </View>
    </>
  );
}

export default function ChatScreen({ navigation }) {
  const { t } = useLanguage();
  const [user, setUser] = useState(null);
  const [checkingUser, setCheckingUser] = useState(true);
  const [chat, setChat] = useState(null);
  const [loadingChat, setLoadingChat] = useState(true);
  const [chatError, setChatError] = useState("");

  useEffect(() => {
    const unsubscribe = watchChatUser((nextUser) => {
      setUser(nextUser);
      setCheckingUser(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadChat = () => {
      setChatError("");
      fetchActiveChat()
        .then((nextChat) => {
          if (mounted) setChat(nextChat);
        })
        .catch((err) => {
          if (mounted) {
            setChat(null);
            setChatError(err.message || t("chat.loadChatFailed"));
          }
        })
        .finally(() => {
          if (mounted) setLoadingChat(false);
        });
    };

    loadChat();
    const id = setInterval(loadChat, 60000);

    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, [t]);

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar style="light" />
      <SafeAreaView edges={["top"]} style={s.topSafe} />
      <View style={s.screenHeader}>
        <View style={s.headerTitles}>
          <Text style={s.headerTitle}>{t("chat.title")}</Text>
          <Text style={s.headerSubtitle}>{t("chat.subtitle")}</Text>
        </View>
      </View>

      <View style={s.content}>
        {!!chatError && <Text style={s.inlineError}>{chatError}</Text>}
        {checkingUser ? (
          <View style={s.center}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : user && loadingChat ? (
          <View style={s.center}>
            <ActivityIndicator color={colors.primary} />
            <Text style={s.centerText}>{t("chat.loadingChat")}</Text>
          </View>
        ) : user && !chat ? (
          <View style={s.center}>
            <Feather name="message-circle" size={28} color={colors.muted} />
            <Text style={s.centerText}>{t("chat.noActiveChat")}</Text>
          </View>
        ) : user ? (
          <ChatRoom user={user} chat={chat} />
        ) : (
          <AuthForm navigation={navigation} />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  topSafe: {
    backgroundColor: colors.primary,
  },
  screenHeader: {
    backgroundColor: colors.primary,
    paddingHorizontal: space.lg,
    paddingTop: 12,
    paddingBottom: 18,
  },
  headerTitles: {
    minHeight: 34,
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: font.bold,
    fontSize: 16,
    color: colors.white,
  },
  headerSubtitle: {
    fontFamily: font.regular,
    fontSize: 11.5,
    color: colors.white,
    opacity: 0.78,
    marginTop: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: space.lg,
    paddingTop: space.md,
  },
  authBody: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    padding: space.xl,
  },
  authIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: space.md,
  },
  authTitle: {
    fontFamily: font.bold,
    fontSize: 20,
    color: colors.text,
  },
  authSubtitle: {
    fontFamily: font.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.muted,
    marginTop: 4,
    marginBottom: space.lg,
  },
  input: {
    minHeight: 48,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    marginBottom: space.md,
    fontFamily: font.medium,
    fontSize: 14.5,
    color: colors.text,
    backgroundColor: colors.cardAlt,
  },
  fullButton: {
    marginTop: space.sm,
  },
  error: {
    fontFamily: font.medium,
    fontSize: 13,
    color: colors.red,
    marginBottom: space.sm,
  },
  chatHeader: {
    marginBottom: space.md,
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 1,
    margin: space.md,
  },
  chatTitle: {
    fontFamily: font.bold,
    fontSize: 18,
    color: colors.text,
  },
  chatSubtitle: {
    fontFamily: font.regular,
    fontSize: 12.5,
    color: colors.muted,
    marginTop: 2,
  },
  signOutButton: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  chatInfoPanel: {
    backgroundColor: colors.goldWash,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    borderRadius: radius.lg,
    paddingHorizontal: space.md,
    paddingVertical: space.md,
    marginBottom: space.md,
  },
  chatInfoDetail: {
    fontFamily: font.bold,
    fontSize: 11.5,
    color: colors.goldText,
    marginBottom: 3,
    textTransform: "uppercase",
  },
  chatInfoTitle: {
    fontFamily: font.bold,
    fontSize: 15,
    color: colors.text,
    marginBottom: 4,
  },
  adminMessage: {
    fontFamily: font.regular,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.goldText,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  centerText: {
    fontFamily: font.medium,
    fontSize: 13,
    color: colors.muted,
    marginTop: space.sm,
  },
  messageList: {
    paddingVertical: space.sm,
  },
  messageRow: {
    flexDirection: "row",
    marginBottom: space.sm,
  },
  messageRowMine: {
    justifyContent: "flex-end",
  },
  bubble: {
    maxWidth: "82%",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  bubbleMine: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  messageName: {
    fontFamily: font.bold,
    fontSize: 11.5,
    color: colors.primary,
    marginBottom: 2,
  },
  messageText: {
    fontFamily: font.regular,
    fontSize: 14.5,
    lineHeight: 20,
    color: colors.text,
  },
  messageTextMine: {
    color: colors.white,
  },
  messageTime: {
    alignSelf: "flex-end",
    fontFamily: font.regular,
    fontSize: 10.5,
    color: colors.muted,
    marginTop: 4,
  },
  messageTimeMine: {
    color: "rgba(255,255,255,0.78)",
  },
  inlineError: {
    fontFamily: font.medium,
    fontSize: 12.5,
    color: colors.red,
    marginBottom: space.sm,
  },
  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    padding: space.sm,
    margin:5
  },
  messageInput: {
    flex: 1,
    maxHeight: 110,
    minHeight: 40,
    paddingHorizontal: space.md,
    paddingVertical: 9,
    fontFamily: font.regular,
    fontSize: 14.5,
    color: colors.text,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  sendButtonPressed: {
    backgroundColor: colors.primaryDark,
  },
  sendButtonDisabled: {
    opacity: 0.45,
  },
});
