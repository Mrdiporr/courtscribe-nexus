import { beforeEach, describe, expect, it } from 'vitest';
import { getAllSessions, getSession, saveSession } from '@/lib/storage';
import {
  getOfflineTranscript,
  getTranscriptsNeedingSync,
  saveOfflineTranscript,
  type OfflineTranscript,
} from '@/lib/offlineStorage';
import { setTestAuthUser } from '@/test/setup';
import type { Session } from '@/types/session';

function makeSession(id: string, caseTitle: string): Session {
  const now = new Date();
  return {
    id,
    createdAt: now,
    updatedAt: now,
    status: 'closed',
    recordingPosture: 'personal_notes',
    reviewComplete: false,
    totalDurationMs: 0,
    caseTitle,
  };
}

function makeTranscript(sessionId: string): OfflineTranscript {
  const now = new Date();
  return {
    id: `transcript_${sessionId}`,
    sessionId,
    fullText: 'Private transcript text',
    segments: [],
    languageCode: 'en',
    createdAt: now,
    updatedAt: now,
    needsSync: true,
  };
}

function uniqueId() {
  return `scope_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

describe('account-scoped local court data', () => {
  beforeEach(() => setTestAuthUser('account-a'));

  it('keeps session lists and direct session lookups private to the signed-in account', async () => {
    const id = uniqueId();
    await saveSession(makeSession(id, 'Account A case'));

    setTestAuthUser('account-b');
    expect(await getSession(id)).toBeUndefined();
    expect((await getAllSessions()).some(session => session.id === id)).toBe(false);

    await saveSession(makeSession(id, 'Account B case'));
    setTestAuthUser('account-a');
    expect((await getSession(id))?.caseTitle).toBe('Account A case');
  });

  it('keeps offline transcripts and pending sync items private to the signed-in account', async () => {
    const sessionId = uniqueId();
    await saveOfflineTranscript(makeTranscript(sessionId));

    setTestAuthUser('account-b');
    expect(await getOfflineTranscript(sessionId)).toBeUndefined();
    expect((await getTranscriptsNeedingSync()).some(item => item.sessionId === sessionId)).toBe(false);

    setTestAuthUser('account-a');
    expect((await getOfflineTranscript(sessionId))?.fullText).toBe('Private transcript text');
  });

  it('denies local court data access when signed out', async () => {
    setTestAuthUser(null);
    await expect(getAllSessions()).rejects.toThrow('Sign in to access locally stored court data.');
  });
});