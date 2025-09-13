import { v4 as uuidv4 } from 'uuid';
import { generateAnonId } from '../utils/anon';

interface Group {
  id: string;
  name: string;
  rotationIntervalMinutes: number;
  createdAt: Date;
}

interface Participant {
  id: string;
  groupId: string;
  anonymousUserId: string;
  currentIssueId: string;
  nextRotation: Date;
  joinedAt: Date;
  lastActive: Date;
}

interface Message {
  id: string;
  groupId: string;
  anonymousUserId: string;
  issueId: string;
  message: string;
  createdAt: Date;
}

class MemoryStore {
  private static instance: MemoryStore;
  private groups: Group[] = [];
  private participants: Participant[] = [];
  private messages: Message[] = [];

  private constructor() {}

  static getInstance(): MemoryStore {
    if (!MemoryStore.instance) {
      MemoryStore.instance = new MemoryStore();
    }
    return MemoryStore.instance;
  }

  getGroups(): (Group & { participantCount: number })[] {
    return this.groups.map(group => ({
      ...group,
      participantCount: this.participants.filter(p => p.groupId === group.id).length,
    }));
  }

  getGroup(id: string): Group | undefined {
    return this.groups.find(g => g.id === id);
  }

  createGroup(name: string, rotationIntervalMinutes: number): Group {
    if (!name || rotationIntervalMinutes < 5 || rotationIntervalMinutes > 60) {
      throw new Error('Invalid group name or rotation interval');
    }
    const group: Group = {
      id: uuidv4(),
      name,
      rotationIntervalMinutes,
      createdAt: new Date(),
    };
    this.groups.push(group);
    return group;
  }

  deleteGroup(id: string): void {
    this.groups = this.groups.filter(g => g.id !== id);
    this.participants = this.participants.filter(p => p.groupId !== id);
    this.messages = this.messages.filter(m => m.groupId !== id);
  }

  addParticipant(groupId: string): Participant {
    if (!this.getGroup(groupId)) {
      throw new Error('Group not found');
    }
    const anonId = generateAnonId();
    const participant: Participant = {
      id: uuidv4(),
      groupId,
      anonymousUserId: anonId,
      currentIssueId: anonId,
      nextRotation: new Date(Date.now() + 15 * 60 * 1000),
      joinedAt: new Date(),
      lastActive: new Date(),
    };
    this.participants.push(participant);
    return participant;
  }

  getParticipants(groupId: string): Participant[] {
    return this.participants.filter(p => p.groupId === groupId);
  }

  addMessage(groupId: string, anonymousUserId: string, issueId: string, message: string): Message {
    if (!this.getGroup(groupId)) {
      throw new Error('Group not found');
    }
    if (!message.trim()) {
      throw new Error('Message cannot be empty');
    }
    const msg: Message = {
      id: uuidv4(),
      groupId,
      anonymousUserId,
      issueId,
      message,
      createdAt: new Date(),
    };
    this.messages.push(msg);
    return msg;
  }

  getMessages(groupId: string): Message[] {
    return this.messages.filter(m => m.groupId === groupId);
  }
}

export const store = MemoryStore.getInstance();