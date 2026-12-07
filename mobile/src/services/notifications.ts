import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import type { ScheduleItem } from "../types/schedule";
import { formatTime12, reminderDate, type Translate } from "../utils/schedule";

const CHANNEL_ID = "schedule";
const MAX_SCHEDULED = 30; // iOS keeps at most 64 pending local notifications
const ACCENT = "#4F46E5";

// show reminders even while the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export type PermissionState = "granted" | "denied" | "undetermined";

const isSchedule = (data: unknown) => (data as { type?: string } | undefined)?.type === "schedule";

export async function ensureChannel() {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: "Schedule reminders",
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: ACCENT,
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });
}

export async function getPermission(): Promise<PermissionState> {
  const p = await Notifications.getPermissionsAsync();
  if (p.granted) return "granted";
  return p.canAskAgain ? "undetermined" : "denied";
}

// asks once if allowed; on Android 13+ the prompt only appears after a channel exists
export async function ensurePermission(): Promise<PermissionState> {
  await ensureChannel();
  const current = await getPermission();
  if (current !== "undetermined") return current;
  const res = await Notifications.requestPermissionsAsync();
  return res.granted ? "granted" : res.canAskAgain ? "undetermined" : "denied";
}

const idFor = (itemId: string) => `schedule-${itemId}`;

function bodyFor(item: ScheduleItem, t: Translate) {
  const line = `${t(`plan.notif.when${item.remindBefore}`)} · ${formatTime12(item.time)}`;
  return item.note ? `${line}\n${item.note}` : line;
}

async function doSync(items: ScheduleItem[], t: Translate) {
  if ((await getPermission()) !== "granted") return;
  await ensureChannel();

  const now = Date.now();
  const upcoming = items
    .map((item) => ({ item, at: reminderDate(item) }))
    .filter(({ at }) => at.getTime() > now + 5000)
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, MAX_SCHEDULED);

  const wanted = new Set(upcoming.map(({ item }) => idFor(item.id)));

  // remove reminders of deleted, changed-to-the-past or too-far-away items
  const existing = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    existing
      .filter((n) => isSchedule(n.content.data) && !wanted.has(n.identifier))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
  );

  // (re)schedule: the same identifier replaces the old one, so edits update the reminder
  for (const { item, at } of upcoming) {
    await Notifications.scheduleNotificationAsync({
      identifier: idFor(item.id),
      content: {
        title: item.title,
        body: bodyFor(item, t),
        sound: true,
        color: ACCENT,
        data: { type: "schedule", scheduleId: item.id, date: item.date },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL_ID },
    });
  }
}

// runs one sync at a time, so quick successive changes never overlap
let chain: Promise<void> = Promise.resolve();
export function syncScheduleNotifications(items: ScheduleItem[], t: Translate) {
  chain = chain.then(() => doSync(items, t)).catch((e) => console.warn("Reminder sync failed:", e));
  return chain;
}

// removes reminders from the notification panel (all of them, or just one day's)
export async function dismissScheduleNotifications(date?: string) {
  try {
    const shown = await Notifications.getPresentedNotificationsAsync();
    await Promise.all(
      shown
        .filter((n) => {
          const data = n.request.content.data as { type?: string; date?: string } | undefined;
          return isSchedule(data) && (!date || data?.date === date);
        })
        .map((n) => Notifications.dismissNotificationAsync(n.request.identifier))
    );
  } catch {
    // nothing to dismiss
  }
}

// on logout: no more reminders for the old account
export async function cancelScheduleNotifications() {
  try {
    const existing = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(
      existing
        .filter((n) => isSchedule(n.content.data))
        .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
    );
    await dismissScheduleNotifications();
  } catch {
    // ignore
  }
}