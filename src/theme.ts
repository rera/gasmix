/** Bold Utility. Signal red is the only accent, and only for large bold type or filled controls. */

export const signalRed = '#E21C2A';
export const cream = '#F3EFE6';
export const ink = '#0B0B0A';
export const chipFill = '#E7E1D4';

export type Palette = {
  background: string;
  text: string;
  accent: string;
  onAccent: string;
  chip: string;
  chipText: string;
  chipBorder: string;
  stepper: string;
  onStepper: string;
  unitSelected: string;
  onUnitSelected: string;
  modal: string;
  modalScrim: string;
  placeholder: string;
};

export const lightPalette: Palette = {
  background: cream,
  text: ink,
  accent: signalRed,
  onAccent: '#FFFFFF',
  chip: chipFill,
  chipText: ink,
  chipBorder: ink,
  stepper: ink,
  onStepper: '#FFFFFF',
  unitSelected: ink,
  onUnitSelected: '#FFFFFF',
  modal: cream,
  modalScrim: 'rgba(11,11,10,0.46)',
  placeholder: '#8C867C',
};

export const darkPalette: Palette = {
  background: ink,
  text: cream,
  accent: signalRed,
  onAccent: '#FFFFFF',
  chip: '#171716',
  chipText: cream,
  chipBorder: cream,
  stepper: signalRed,
  onStepper: '#FFFFFF',
  unitSelected: signalRed,
  onUnitSelected: '#FFFFFF',
  modal: '#141210',
  modalScrim: 'rgba(0,0,0,0.72)',
  placeholder: '#6E6A62',
};
