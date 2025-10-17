import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { DailyLog } from '@prisma/client'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const calculateTotalHours = (logs: DailyLog[]) =>
  logs.reduce((sum, log) => sum + Number(log.renderedHours || 0), 0);
