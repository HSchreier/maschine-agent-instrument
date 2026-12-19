import type { Pattern } from "../types";

interface MIDIEvent {
  deltaTime: number;
  eventType: number;
  channel: number;
  note?: number;
  velocity?: number;
  controller?: number;
  value?: number;
}

export function exportPatternToMIDI(
  pattern: Pattern,
  filename: string = "pattern.mid",
) {
  const events: MIDIEvent[] = [];
  const ppq = 480; // Pulses per quarter note
  const bpm = pattern.tempo;
  const beatDuration = 60000 / bpm; // ms per beat
  const stepDuration = ((beatDuration / 4) * ppq) / 1000; // in PPQ

  // Set tempo
  const tempoBytes = numberTo3Bytes(Math.round(60000000 / bpm));
  events.push({
    deltaTime: 0,
    eventType: 0xff,
    channel: 0x51,
    value: tempoBytes,
  });

  // Add notes from grid
  const noteOnEvents: {
    time: number;
    note: number;
    velocity: number;
    channel: number;
  }[] = [];
  const noteOffEvents: { time: number; note: number; channel: number }[] = [];

  pattern.grid.forEach((row, rowIdx) => {
    const note = 60 + (7 - rowIdx); // Map rows to notes (C4 upward)
    row.forEach((velocity, colIdx) => {
      const time = colIdx * stepDuration;
      if (velocity > 0) {
        noteOnEvents.push({ time, note, velocity, channel: 0 });
        noteOffEvents.push({
          time: time + stepDuration * 0.9,
          note,
          channel: 0,
        });
      }
    });
  });

  // Sort and convert to delta times
  const allEvents = [...noteOnEvents, ...noteOffEvents].sort(
    (a, b) => a.time - b.time,
  );
  let currentTime = 0;

  allEvents.forEach((event: any) => {
    const deltaTime = Math.round(event.time - currentTime);
    currentTime = event.time;

    if ("velocity" in event) {
      // Note on
      events.push({
        deltaTime,
        eventType: 0x90,
        channel: event.channel,
        note: event.note,
        velocity: (event.velocity as number) || 64,
      });
    } else {
      // Note off
      events.push({
        deltaTime,
        eventType: 0x80,
        channel: event.channel,
        note: event.note,
        velocity: 64,
      });
    }
  });

  // End of track
  events.push({
    deltaTime: 0,
    eventType: 0xff,
    channel: 0x2f,
  });

  const midiBuffer = buildMIDIFile(events, ppq);
  downloadFile(midiBuffer, filename);
}

function numberTo3Bytes(num: number): number {
  return (
    (((num >> 16) & 0xff) << 16) | (((num >> 8) & 0xff) << 8) | (num & 0xff)
  );
}

function buildMIDIFile(events: MIDIEvent[], ppq: number): ArrayBuffer {
  const writer = new MIDIWriter();

  // Header chunk
  writer.writeString("MThd"); // Chunk type
  writer.writeInt32(6); // Chunk length
  writer.writeInt16(0); // Format type (0 = single track)
  writer.writeInt16(1); // Number of tracks
  writer.writeInt16(ppq); // Ticks per quarter note

  // Track chunk
  const trackData = encodeTrackEvents(events);
  writer.writeString("MTrk"); // Chunk type
  writer.writeInt32(trackData.length); // Chunk length
  writer.writeBytes(trackData);

  return writer.getBuffer();
}

function encodeTrackEvents(events: MIDIEvent[]): Uint8Array {
  const data: number[] = [];

  events.forEach((event) => {
    // Write variable length quantity for delta time
    data.push(...encodeVLQ(event.deltaTime));

    if (event.eventType === 0xff) {
      // Meta event
      data.push(0xff);
      data.push(event.channel);
      if (event.channel === 0x51 && event.value) {
        // Set tempo
        data.push(3);
        data.push((event.value >> 16) & 0xff);
        data.push((event.value >> 8) & 0xff);
        data.push(event.value & 0xff);
      } else if (event.channel === 0x2f) {
        // End of track
        data.push(0);
      }
    } else {
      // MIDI message
      data.push(event.eventType | (event.channel || 0));
      if (event.note !== undefined) data.push(event.note);
      if (event.velocity !== undefined) data.push(event.velocity);
    }
  });

  return new Uint8Array(data);
}

function encodeVLQ(value: number): number[] {
  const bytes: number[] = [];
  let v = value & 0x7f;
  value >>= 7;

  while (value > 0) {
    bytes.unshift(v | 0x80);
    v = value & 0x7f;
    value >>= 7;
  }

  bytes.push(v);
  return bytes;
}

class MIDIWriter {
  private data: number[] = [];

  constructor() {
    // Start with empty data
  }

  writeString(str: string) {
    for (let i = 0; i < str.length; i++) {
      this.data.push(str.charCodeAt(i));
    }
  }

  writeInt16(value: number) {
    this.data.push((value >> 8) & 0xff);
    this.data.push(value & 0xff);
  }

  writeInt32(value: number) {
    this.data.push((value >> 24) & 0xff);
    this.data.push((value >> 16) & 0xff);
    this.data.push((value >> 8) & 0xff);
    this.data.push(value & 0xff);
  }

  writeBytes(bytes: Uint8Array) {
    this.data.push(...Array.from(bytes));
  }

  getBuffer(): ArrayBuffer {
    return new Uint8Array(this.data).buffer;
  }
}

function downloadFile(buffer: ArrayBuffer, filename: string) {
  const blob = new Blob([buffer], { type: "audio/midi" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
