/**
 * Lightweight class name joiner for Stage 1 UI primitives.
 */
export function cn(...inputs: Array<string | false | null | undefined>): string {
  return inputs.filter(Boolean).join(" ");
}
