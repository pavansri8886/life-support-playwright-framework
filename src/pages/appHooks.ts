// The app's HTML uses Italian names. This file maps them to English.

export const DRAWERS = {
  ventilation: 'ventilazione',
  mode: 'modalita',
  gas: 'gas',
  humidifier: 'umidificatore',
  manoeuvres: 'manovre',
  alarms: 'allarmi',
} as const;
export type Drawer = keyof typeof DRAWERS;

export const MANOEUVRES = {
  inspiratoryHold: 'pausa-inspiratoria',
  expiratoryHold: 'pausa-espiratoria',
} as const;
export type Manoeuvre = keyof typeof MANOEUVRES;

export const ALARM_EDGES = {
  redLow: 'basso',
  yellowLow: 'preBasso',
  yellowHigh: 'preAlto',
  redHigh: 'alto',
} as const;
export type AlarmEdge = keyof typeof ALARM_EDGES;

export const LUNG_PRESETS = {
  normal: 'normale',
  copd: 'bpco',
  ards: 'ards',
  covid: 'covid',
  anaphylaxis: 'anafilassi',
  pulmonaryOedema: 'edemaPolmonare',
  pneumonia: 'polmonite',
  bronchoscopy: 'fibroscopia',
} as const;
export type LungPreset = keyof typeof LUNG_PRESETS;

const fam = (name: string) => `[data-fam="${name}"]`;

export const HOOKS = {
  title: '.simvent__titolo',
  header: '.simvent__testata',
  status: '.simvent__pillola',
  mode: '.simvent__modo-sigla',
  alarmBanner: '.simvent__allarme',
  silence: fam('silenzia'),
  drawerHandle: (drawer: Drawer) => fam(`maniglia-${DRAWERS[drawer]}`),
  drawer: (drawer: Drawer) => fam(`cassetto-${DRAWERS[drawer]}`),
  startStop: fam('avvia'),
  modeOption: (mode: string) => fam(`modalita-${mode}`),
  manoeuvre: (name: Manoeuvre) => fam(`manovra-${MANOEUVRES[name]}`),
  setting: (key: string) => fam(`manopola-${key}`),
  settingTape: '.simvent__nastro',
  measureTile: 'aside .simvent__tessera',
  measureLabel: '.simvent__etichetta',
  alarmLimit: (alarm: string, edge: AlarmEdge) => fam(`soglia-${alarm}-${ALARM_EDGES[edge]}`),
  resetAllLimits: fam('limiti-ripristina'),
};
