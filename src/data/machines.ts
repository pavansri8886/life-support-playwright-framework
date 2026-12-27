import type { Drawer } from '../pages/appHooks';

export type Machine = 'invasive' | 'niv' | 'anesthesia' | 'highflow';

export interface MachineSpec {
  title: string;
  mode: string;
  settings: Record<string, string>;
  drawers: Drawer[];
  // Shows a number only when the machine is running
  liveMeasure: string;
}

export const MACHINES: Record<Machine, MachineSpec> = {
  invasive: {
    title: 'Invasive Ventilation',
    mode: 'VC',
    settings: { volume: '500', frequency: '12', peep: '5', fio2: '40', ratio: '1:2' },
    drawers: ['ventilation', 'mode', 'humidifier', 'manoeuvres', 'alarms'],
    liveMeasure: 'P peak',
  },
  niv: {
    title: 'Non-Invasive Ventilation',
    mode: 'PS',
    settings: { psLevel: '10', peep: '5', fio2: '40', backupFrequency: '12' },
    drawers: ['ventilation', 'mode', 'humidifier', 'manoeuvres', 'alarms'],
    liveMeasure: 'P peak',
  },
  anesthesia: {
    title: 'Anaesthesia Machine',
    mode: 'VC',
    settings: { volume: '500', frequency: '12', peep: '5', fgf: '2.0', targetMac: '1.0' },
    drawers: ['ventilation', 'mode', 'gas', 'manoeuvres', 'alarms'],
    liveMeasure: 'EtCO₂',
  },
  highflow: {
    title: 'High Flow',
    mode: 'AF',
    settings: { fio2: '40', fgf: '40.0', temperature: '37' },
    drawers: ['ventilation', 'mode', 'humidifier', 'alarms'],
    liveMeasure: 'Delivered temperature',
  },
};
