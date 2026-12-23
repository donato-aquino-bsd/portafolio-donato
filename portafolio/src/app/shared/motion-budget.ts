/** Optional browser hints only reduce decorative work, never user features. */
export function limitedMotionBudget(): boolean {
  const hints = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return Boolean(
    hints.connection?.saveData ||
      (hints.deviceMemory && hints.deviceMemory <= 4) ||
      (hints.hardwareConcurrency && hints.hardwareConcurrency <= 4),
  );
}
