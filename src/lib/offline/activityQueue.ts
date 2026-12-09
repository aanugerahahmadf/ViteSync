import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";

import { insertActivity } from "@/modules/activities/repositories/activity.repository";
import type { ActivityInsert } from "@/modules/activities/types/activity.types";

const QUEUE_KEY = "sehatku.activity-queue.v1";

type QueuedActivity = {
  id: string;
  user_id: string;
  payload: ActivityInsert;
  queued_at: string;
};

async function readQueue(): Promise<QueuedActivity[]> {
  const raw = await AsyncStorage.getItem(QUEUE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as QueuedActivity[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeQueue(items: QueuedActivity[]): Promise<void> {
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(items));
}

export function newActivityId(): string {
  return Crypto.randomUUID();
}

/**
 * Store an activity locally when the server cannot be reached.
 * The client-generated UUID keeps retries idempotent.
 */
export async function queueActivity(userId: string, payload: ActivityInsert): Promise<string> {
  const id = payload.id ?? newActivityId();
  const queue = await readQueue();
  queue.push({
    id,
    user_id: userId,
    payload: { ...payload, id },
    queued_at: new Date().toISOString(),
  });
  await writeQueue(queue);
  return id;
}

export async function pendingCount(): Promise<number> {
  return (await readQueue()).length;
}

/** Push queued activities. Successful items leave the queue. */
export async function flushActivityQueue(userId: string): Promise<{ synced: number; failed: number }> {
  const queue = await readQueue();
  const mine = queue.filter((item) => item.user_id === userId);
  if (mine.length === 0) return { synced: 0, failed: 0 };

  const remaining: QueuedActivity[] = [];
  let synced = 0;
  let failed = 0;

  for (const item of mine) {
    try {
      await insertActivity(userId, item.payload);
      synced += 1;
    } catch {
      remaining.push(item);
      failed += 1;
    }
  }

  const others = queue.filter((item) => item.user_id !== userId);
  await writeQueue([...others, ...remaining]);
  return { synced, failed };
}
