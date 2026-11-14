import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { getUnreadCount } from "../services/notificationStorage";

const POLL_MS = 20000;

// Drives the small badge on the menu's Notifications row and the hamburger
// icon. Refreshes on screen focus and on a short interval, since new
// notifications can be recorded in the background (Home's results poll)
// while the user is sitting on a different screen.
export default function useUnreadNotificationCount() {
  const [count, setCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      getUnreadCount().then(setCount);
    }, []),
  );

  useEffect(() => {
    const id = setInterval(() => {
      getUnreadCount().then(setCount);
    }, POLL_MS);
    return () => clearInterval(id);
  }, []);

  return count;
}
