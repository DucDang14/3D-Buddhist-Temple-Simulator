// Character forward is local -Z. This yaw points it at the actual altar position.
export function altarFacing(x: number, z: number, altarX: number, altarZ: number) {
  return Math.atan2(x - altarX, z - altarZ);
}

// One bow: settle onto the mat, lower, hold briefly, then return upright.
export function bowTilt(seconds: number) {
  if (seconds < .35 || seconds >= 3.8) return 0;
  const progress = seconds < 1.6 ? (seconds - .35) / 1.25 : seconds < 2.4 ? 1 : 1 - (seconds - 2.4) / 1.4;
  const eased = progress * progress * (3 - 2 * progress);
  return -1.15 * eased;
}
