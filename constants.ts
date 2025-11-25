import { SalaryConfig } from "./types";

export const DEFAULT_SALARY_CONFIG: SalaryConfig = {
  monthlySalary: 15000,
  workingDaysPerMonth: 21.75,
  workingHoursPerDay: 8,
  startHour: 9,
  endHour: 18,
};

export const STATUS_COLORS = {
  TODO: 'bg-slate-100 text-slate-600 border-slate-200',
  IN_PROGRESS: 'bg-blue-50 text-blue-600 border-blue-200',
  DONE: 'bg-green-50 text-green-600 border-green-200',
};

export const STATUS_LABELS = {
  TODO: '未开始',
  IN_PROGRESS: '进行中',
  DONE: '已完成',
};