export interface MetricCard {
  label: string;
  value: string;
  goal: string;
  change: string;
  icon: string;
  progress: number;
  bars: number[];
  tone: 'lime' | 'mint' | 'violet';
}

export interface WeekDay {
  day: string;
  value: number;
}
