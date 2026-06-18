export function skeletonRows(count = 8): { id: number }[] {
  return Array.from({ length: count }, (_, i) => ({ id: -(i + 1) }));
}
