/** Unique, clearly-labelled test data so shared-demo records never collide. */
export function uniqueName(prefix: string): string {
  // Create a timestamp-based portion of the name.
  const stamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
  // Add a random suffix to avoid collisions within the same timestamp.
  const rand = Math.random().toString(36).slice(2, 7);
  // Combine the prefix, timestamp, and random suffix.
  return `${prefix} VR-${stamp}-${rand}`;
}

export const readOnly = process.env.READ_ONLY === '1';
