/* ---------- зима: голые деревья ---------- */
export let bareTrees = false;
export let pineColors = ['#2e5a40', '#1e3a2c', '#244a36'];
export const PINE_COLORS: Record<2 | 3, string[]> = {
  2: ['#2f5c59', '#1c3a38', '#234845'],
  3: ['#eef4fc', '#1d3e3c', '#2c5553'],
};
export function setBareTrees(value: boolean) {
  bareTrees = value;
}
export function setPineColors(value: string[]) {
  pineColors = value;
}
