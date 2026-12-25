/** Unique, clearly-labelled test data so shared-demo records never collide. */
export function uniqueName(prefix: string): string {
  const stamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix} VR-${stamp}-${rand}`;
}

export const readOnly = process.env.READ_ONLY === '1';
