import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import type { AcademicTask } from "../types/task";
import { formatTime12, type Translate } from "../utils/schedule";
import { dueAt } from "../utils/tasks";
import { getPermission } from "./notifications";

const CHANNEL_ID = "deadlines";
const MAX_SCHEDULED = 30; // schedule reminders use the other 30 (iOS allows 64 in total)
const ACCENT = "#F97316";

const isTask = (data: unknown) => (data as { type?: string } | undefined)?.type === "task";
const idFor = (taskId: string, lead: number) => `task-${taskId}-${lead}`;

async function ensureDeadlineChannel() {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: "Assignment & exam deadlines",
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: ACCENT,
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });
}

function contentFor(task: AcademicTask, lead: number, t: Translate) {
  const lines = [`${t(`tasks.notifWhen${lead}`)} · ${formatTime12(task.dueTime)}`];
  if (task.course) lines.push(task.course);
  return { title: `${t(`tasks.type.${task.type}`)}: ${task.title}`, body: lines.join("\n") };
}

async function doSync(tasks: AcademicTask[], t: Translate) {
  if ((await getPermission()) !== "granted") return;
  await ensureDeadlineChannel();

  const now = Date.now();
  const entries = tasks
    .filter((task) => !task.completedAt)
    .flatMap((task) =>
      task.remindBefore.map((lead) => ({ task, lead, at: new Date(dueAt(task).getTime() - lead * 60 * 1000) }))
    )
    .filter((e) => e.at.getTime() > now + 5000)
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, MAX_SCHEDULED);

  const wanted = new Set(entries.map((e) => idFor(e.task.id, e.lead)));

  // remove reminders of deleted, completed or edited deadlines
  const existing = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    existing
      .filter((n) => isTask(n.content.data) && !wanted.has(n.identifier))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
  );

  for (const { task, lead, at } of entries) {
    await Notifications.scheduleNotificationAsync({
      identifier: idFor(task.id, lead),
      content: {
        ...contentFor(task, lead, t),
        sound: true,
        color: ACCENT,
        data: { type: "task", taskId: task.id, date: task.dueDate },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL_ID },
    });
  }
}

// one sync at a time
let chain: Promise<void> = Promise.resolve();
export function syncTaskNotifications(tasks: AcademicTask[], t: Translate) {
  chain = chain.then(() => doSync(tasks, t)).catch((e) => console.warn("Deadline reminder sync failed:", e));
  return chain;
}

// opening the tracker = the reminders were seen
export async function dismissTaskNotifications() {
  try {
    const shown = await Notifications.getPresentedNotificationsAsync();
    await Promise.all(
      shown
        .filter((n) => isTask(n.request.content.data))
        .map((n) => Notifications.dismissNotificationAsync(n.request.identifier))
    );
  } catch {
    // nothing to dismiss
  }
}

// on logout
export async function cancelTaskNotifications() {
  try {
    const existing = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(
      existing.filter((n) => isTask(n.content.data)).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
    );
    await dismissTaskNotifications();
  } catch {
    // ignore
  }
}