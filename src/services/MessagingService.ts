import { FirestoreService } from './FirestoreService';
import type { Message } from '../types/models';
import { v4 as uuidv4 } from 'uuid';

export type ThreadSummary = {
  threadId: string;
  lastMessage: Message;
  otherParticipantId: string;
  landlordId?: string;
};

export function buildThreadId(propertyId: string, fromId: string, toId: string): string {
  const ids = [fromId, toId].sort();
  return `${propertyId}_${ids[0]}_${ids[1]}`;
}

export const MessagingService = {
  async getThreadsForLandlord(landlordId: string): Promise<ThreadSummary[]> {
    const messages = await FirestoreService.getAllMessagesForLandlord(landlordId);
    return groupMessagesIntoThreads(messages, null);
  },

  async getThreadsForTenant(landlordId: string, tenantId: string): Promise<ThreadSummary[]> {
    const messages = await FirestoreService.getAllMessagesForLandlord(landlordId);
    const filtered = messages.filter((m) => m.fromId === tenantId || m.toId === tenantId);
    return groupMessagesIntoThreads(filtered, tenantId);
  },

  async getThreadsForManager(landlordIds: string[], managerId: string): Promise<ThreadSummary[]> {
    const all: ThreadSummary[] = [];
    for (const lid of landlordIds) {
      const messages = await FirestoreService.getAllMessagesForLandlord(lid);
      const filtered = messages.filter((m) => m.fromId === managerId || m.toId === managerId);
      const threads = groupMessagesIntoThreads(filtered, managerId);
      threads.forEach((t) => {
        all.push({ ...t, landlordId: lid });
      });
    }
    all.sort((a, b) => b.lastMessage.timestamp.getTime() - a.lastMessage.timestamp.getTime());
    return all;
  },

  async sendMessage(
    landlordId: string,
    fromId: string,
    toId: string,
    threadId: string,
    content: string,
    imageUrl?: string
  ): Promise<void> {
    const message: Message = {
      id: uuidv4(),
      fromId,
      toId,
      content,
      imageUrl,
      timestamp: new Date(),
      threadId,
    };
    await FirestoreService.sendMessage(landlordId, message);
  },
};

function groupMessagesIntoThreads(
  messages: Message[],
  currentUserId: string | null
): ThreadSummary[] {
  const byThread = new Map<string, Message[]>();
  for (const m of messages) {
    const list = byThread.get(m.threadId) || [];
    list.push(m);
    byThread.set(m.threadId, list);
  }
  const summaries: ThreadSummary[] = [];
  byThread.forEach((list, threadId) => {
    list.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    const last = list[list.length - 1];
    const otherId = currentUserId
      ? (last.fromId === currentUserId ? last.toId : last.fromId)
      : last.fromId;
    summaries.push({ threadId, lastMessage: last, otherParticipantId: otherId });
  });
  summaries.sort((a, b) => b.lastMessage.timestamp.getTime() - a.lastMessage.timestamp.getTime());
  return summaries;
}
