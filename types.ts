export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
}

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  createdAt: number;
  aiTip?: string; // For AI generated advice
}

export interface SalaryConfig {
  monthlySalary: number;
  workingDaysPerMonth: number;
  workingHoursPerDay: number;
  startHour: number; // 0-23
  endHour: number; // 0-23
}

export interface Metrics {
  earnedToday: number;
  secondsWorkedToday: number;
  isWorking: boolean;
}