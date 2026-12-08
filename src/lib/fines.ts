export const LOAN_DAYS = 14;
export const FINE_PER_BOOK = 50;

export function daysIssued(issuedAt: string | null | undefined): number {
  if (!issuedAt) return 0;
  const issued = new Date(issuedAt).getTime();
  if (Number.isNaN(issued)) return 0;
  return Math.max(0, Math.floor((Date.now() - issued) / 86_400_000));
}

export function daysOverdue(issuedAt: string | null | undefined): number {
  return Math.max(0, daysIssued(issuedAt) - LOAN_DAYS);
}

export function fineFor(issuedAt: string | null | undefined): number {
  return daysOverdue(issuedAt) * FINE_PER_BOOK;
}
