import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  clearAllNotifications,
  getNotifications,
  markAllRead,
  removeNotification,
} from "../services/notificationStorage";

// For the Notifications screen: loads the log and marks everything read
// whenever the screen is opened (clears the menu badge).
export default function useNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await getNotifications();
    setNotifications(list);
    setLoading(false);
    if (list.some((n) => !n.read)) {
      await markAllRead();
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const remove = useCallback(async (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    await removeNotification(id);
  }, []);

  const clearAll = useCallback(async () => {
    setNotifications([]);
    await clearAllNotifications();
  }, []);

  return { notifications, loading, refresh: load, remove, clearAll };
}
