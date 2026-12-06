import { describe, expect, it } from 'vitest';
import { strFromU8, unzipSync } from 'fflate';
import { createSessionZip, type ExportTranscript } from '@/lib/export';
import type { Session } from '@/types/session';

const session: Session = {
  id: 'ssn123456789',
  createdAt: new Date('2026-12-06T12:00:00.000Z'),
  updatedAt: new Date('2026-12-06T12:00:00.000Z'),
  status: 'closed',
  caseNumber: 'FHC-L-TEST-2026-001',
  recordingPosture: 'personal_notes',
  reviewComplete: false,
  totalDurationMs: 8_000,
};

const transcript: ExportTranscript = {
  text: 'The matter is adjourned.',
  speakerSegments: [{
    id: 'segment_1',
    speakerId: 'speaker_1',
    speakerLabel: 'Court Clerk',
    segmentIndex: 0,
    text: 'The matter is adjourned.',
    startMs: 1_000,
    endMs: 4_000,
  }],
};

async function readBlobBytes(blob: Blob): Promise<Uint8Array> {
  const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) resolve(reader.result);
      else reject(new Error('Could not read test archive.'));
    };
    reader.onerror = () => reject(reader.error ?? new Error('Could not read test archive.'));
    reader.readAsArrayBuffer(blob);
  });
  return new Uint8Array(buffer);
}

describe('session audio and transcript ZIP export', () => {
  it('creates an archive with only the audio and a readable timestamped transcript', async () => {
    const audioBlob = new Blob(['sample webm audio'], { type: 'audio/webm' });
    const archive = await createSessionZip({ session, audioBlob, transcript });
    const entries = unzipSync(await readBlobBytes(archive.blob));

    expect(Object.keys(entries).sort()).toEqual(['audio.webm', 'transcript.txt']);
    expect(strFromU8(entries['audio.webm'] ?? new Uint8Array())).toBe('sample webm audio');
    expect(strFromU8(entries['transcript.txt'] ?? new Uint8Array())).toBe(
      '[0:01–0:04] Court Clerk: The matter is adjourned.',
    );
    expect(archive.fileName).toBe('FHC-L-TEST-2026-001_session_ssn12345_audio_transcript.zip');
  });

  it('uses the full transcript text when speaker segments are unavailable', async () => {
    const archive = await createSessionZip({
      session,
      audioBlob: new Blob(['sample webm audio'], { type: 'audio/webm' }),
      transcript: { text: 'Full transcript fallback.', speakerSegments: [] },
    });
    const entries = unzipSync(await readBlobBytes(archive.blob));

    expect(strFromU8(entries['transcript.txt'] ?? new Uint8Array())).toBe('Full transcript fallback.');
  });

  it('rejects an archive if the audio recording is missing', async () => {
    await expect(createSessionZip({ session, audioBlob: null, transcript })).rejects.toThrow(
      'No audio recording is available for this session.',
    );
  });

  it('rejects an archive if the transcript is missing', async () => {
    await expect(createSessionZip({
      session,
      audioBlob: new Blob(['sample webm audio'], { type: 'audio/webm' }),
      transcript: null,
    })).rejects.toThrow('No transcript is available for this session.');
  });
});