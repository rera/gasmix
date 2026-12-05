export type Palette = {
  background: string;
  oilCard: string;
  fuelCard: string;
  title: string;
  subtitle: string;
  oilValue: string;
  fuelValue: string;
  placeholder: string;
  line: string;
  onBackground: string;
  onBackgroundMuted: string;
  segmentTrack: string;
  segmentActive: string;
  segmentActiveText: string;
  segmentText: string;
  modalScrim: string;
  modalCard: string;
  modalTitle: string;
  modalBody: string;
  fieldBackground: string;
  fieldBorder: string;
  fieldText: string;
  button: string;
  buttonText: string;
};

export const lightPalette: Palette = {
  background: '#F66463',
  oilCard: '#F6F6F6',
  fuelCard: '#E6E6E6',
  title: '#1C1C1E',
  subtitle: '#8E8E93',
  oilValue: '#6E6E73',
  fuelValue: '#1C1C1E',
  placeholder: '#C7C7CC',
  line: '#C7C7CC',
  onBackground: '#FFFFFF',
  onBackgroundMuted: 'rgba(255,255,255,0.9)',
  segmentTrack: 'rgba(255,255,255,0.24)',
  segmentActive: '#FFFFFF',
  segmentActiveText: '#E14E4D',
  segmentText: '#FFFFFF',
  modalScrim: 'rgba(32,12,14,0.48)',
  modalCard: '#FFFFFF',
  modalTitle: '#1C1C1E',
  modalBody: '#636366',
  fieldBackground: '#F6F6F6',
  fieldBorder: '#D1D1D6',
  fieldText: '#1C1C1E',
  button: '#F66463',
  buttonText: '#FFFFFF',
};

export const darkPalette: Palette = {
  background: '#1A1214',
  oilCard: '#2C2326',
  fuelCard: '#3A2E31',
  title: '#F5F5F7',
  subtitle: '#A39A9C',
  oilValue: '#F2F2F7',
  fuelValue: '#FFFFFF',
  placeholder: '#6E6468',
  line: '#5C4E52',
  onBackground: '#F7F1F2',
  onBackgroundMuted: 'rgba(247,241,242,0.72)',
  segmentTrack: 'rgba(255,255,255,0.08)',
  segmentActive: '#F66463',
  segmentActiveText: '#FFFFFF',
  segmentText: '#F3DEDE',
  modalScrim: 'rgba(0,0,0,0.62)',
  modalCard: '#2C2326',
  modalTitle: '#F5F5F7',
  modalBody: '#C7C7CC',
  fieldBackground: '#1A1214',
  fieldBorder: '#5C4E52',
  fieldText: '#FFFFFF',
  button: '#F66463',
  buttonText: '#FFFFFF',
};
