export const STONE_DRAFT_KEYS = [
  "stone_wizard_step1",
  "stone_wizard_step2",
  "stone_wizard_step3",
  "stone_wizard_step4",
];

export function clearStoneDraft() {
  STONE_DRAFT_KEYS.forEach((k) => localStorage.removeItem(k));
}
