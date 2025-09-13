import { randomBytes } from 'crypto';

export function generateAnonId(): string {
  const suffix = randomBytes(2).toString('hex').toUpperCase();
  return 'Issue-${suffix}';
}

export function isRotationDue(nextRotation: Date, intervalMinutes: number): boolean {
  return new Date() >= new Date(nextRotation.getTime() + intervalMinutes * 60 * 1000);
}