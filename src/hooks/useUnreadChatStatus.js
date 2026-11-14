import { useEffect, useRef, useState } from "react";
import { fetchActiveChat } from "../services/chatApi";
import {
  buildChatCollectionName,
  watchChatAuthUser,
  watchGroupMessages,
} from "../services/chatService";
import {
  getSeenChatMessageId,
  markChatRead,
  subscribeChatUnreadChanges,
} from "../services/chatUnreadStorage";
import { notifyNewChatMessage } from "../services/pushNotifications";

const POLL_MS = 60000;

export default function useUnreadChatStatus(chatFocused = false) {
  const [user, setUser] = useState(null);
  const [chat, setChat] = useState(null);
  const [unread, setUnread] = useState(false);
  const latestNotifiedRef = useRef(null);
  const initializedRef = useRef(false);

  useEffect(() => watchChatAuthUser(setUser), []);

  useEffect(() => {
    let mounted = true;

    const loadChat = () => {
      fetchActiveChat()
        .then((nextChat) => {
          if (mounted) setChat(nextChat);
        })
        .catch(() => {
          if (mounted) setChat(null);
        });
    };

    loadChat();
    const id = setInterval(loadChat, POLL_MS);

    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    if (!user || !chat) {
      setUnread(false);
      return undefined;
    }

    let mounted = true;
    const collectionName = buildChatCollectionName(chat);
    initializedRef.current = false;

    const refreshUnread = async (messages) => {
      const latest = messages[messages.length - 1];
      if (!latest) {
        setUnread(false);
        return;
      }

      if (chatFocused) {
        await markChatRead(collectionName, latest.id);
        if (mounted) setUnread(false);
        return;
      }

      const seenId = await getSeenChatMessageId(collectionName);
      if (!initializedRef.current) {
        initializedRef.current = true;
        if (!seenId) await markChatRead(collectionName, latest.id);
        if (mounted) setUnread(false);
        return;
      }

      if (latest.uid === user.uid) {
        await markChatRead(collectionName, latest.id);
        if (mounted) setUnread(false);
        return;
      }

      const hasUnread = latest.id !== seenId;
      if (mounted) setUnread(hasUnread);

      if (hasUnread && latestNotifiedRef.current !== latest.id) {
        latestNotifiedRef.current = latest.id;
        notifyNewChatMessage({
          title: chat.title,
          body: latest.text,
        });
      }
    };

    const unsubscribeStorage = subscribeChatUnreadChanges(() => {
      setUnread(false);
    });
    const unsubscribeMessages = watchGroupMessages(
      collectionName,
      refreshUnread,
      () => setUnread(false),
    );

    return () => {
      mounted = false;
      unsubscribeStorage();
      unsubscribeMessages();
    };
  }, [chat, chatFocused, user]);

  return unread;
}
