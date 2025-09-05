import { generateBackupData, uploadBackup, type BackupData } from '@/services/backupManagerService';

interface DailyBackupItem {
  date: string; // YYYY-MM-DD
  filename: string;
  backupData: BackupData;
}

function normalizeDate(input?: string | null): string | null {
  if (!input) return null;
  // Accept ISO or plain date; avoid timezone shifts
  if (input.includes('T')) return input.split('T')[0];
  // Already a date like YYYY-MM-DD
  return input.slice(0, 10);
}

export async function generateDailyBackupsData(pharmacyId: string, exportedBy: string, options?: { startDate?: string | null; endDate?: string | null }): Promise<DailyBackupItem[]> {
  const full = await generateBackupData(pharmacyId, exportedBy);
  const dates = new Set<string>();

  const addDates = (arr: any[] | undefined, getter: (r: any) => string | null) => {
    if (!arr) return;
    for (const r of arr) {
      const d = getter(r);
      if (d) dates.add(d);
    }
  };

  const d = full.data as any;
  // Transactions by their 'date'
  addDates(d.sales, (r) => normalizeDate(r?.date));
  addDates(d.payments, (r) => normalizeDate(r?.date));
  addDates(d.purchases, (r) => normalizeDate(r?.date));
  addDates(d.expenses, (r) => normalizeDate(r?.date));
  addDates(d.audits, (r) => normalizeDate(r?.date));
  // Entities by their creation date
  addDates(d.products, (r) => normalizeDate(r?.createdAt));
  addDates(d.customers, (r) => normalizeDate(r?.createdAt));
  addDates(d.suppliers, (r) => normalizeDate(r?.createdAt));
  addDates(d.categories, (r) => normalizeDate(r?.createdAt));
  addDates(d.pharmaceuticalForms, (r) => normalizeDate(r?.createdAt));
  addDates(d.effectiveMaterials, (r) => normalizeDate(r?.createdAt));
  addDates(d.users, (r) => normalizeDate(r?.createdAt));
  // Shifts by their startDate
  addDates(d.cashierShifts, (r) => normalizeDate(r?.startDate));

  const sortedDates = Array.from(dates).sort();

  let filteredDates = sortedDates;
  const start = options?.startDate ? normalizeDate(options.startDate) : null;
  const end = options?.endDate ? normalizeDate(options.endDate) : null;
  if (start) filteredDates = filteredDates.filter(d => d >= start);
  if (end) filteredDates = filteredDates.filter(d => d <= end);

  const items: DailyBackupItem[] = filteredDates.map((date) => {
    const inDay = (val?: string | null) => normalizeDate(val) === date;

    const filtered: any = {
      products: (d.products || []).filter((r: any) => inDay(r?.createdAt)),
      customers: (d.customers || []).filter((r: any) => inDay(r?.createdAt)),
      suppliers: (d.suppliers || []).filter((r: any) => inDay(r?.createdAt)),
      categories: (d.categories || []).filter((r: any) => inDay(r?.createdAt)),
      pharmaceuticalForms: (d.pharmaceuticalForms || []).filter((r: any) => inDay(r?.createdAt)),
      effectiveMaterials: (d.effectiveMaterials || []).filter((r: any) => inDay(r?.createdAt)),
      purchases: (d.purchases || []).filter((r: any) => inDay(r?.date)),
      expenses: (d.expenses || []).filter((r: any) => inDay(r?.date)),
      users: (d.users || []).filter((r: any) => inDay(r?.createdAt)),
      cashierShifts: (d.cashierShifts || []).filter((r: any) => inDay(r?.startDate)),
      sales: (d.sales || []).filter((r: any) => inDay(r?.date)),
      payments: (d.payments || []).filter((r: any) => inDay(r?.date)),
    };

    const backupData: BackupData = {
      timestamp: `${date}T00:00:00.000Z`,
      data: filtered,
      metadata: {
        version: full.metadata.version,
        exportedBy,
        pharmacyId,
      },
    };

    const filename = `pharmacy-backup-${date}.json`;
    return { date, filename, backupData };
  }).filter(item => {
    // Skip empty-day backups (no records at all)
    const groups = Object.values(item.backupData.data as Record<string, any[]>);
    return groups.some((arr) => (arr?.length ?? 0) > 0);
  });

  return items;
}

export async function uploadDailyBackups(params: {
  pharmacyId: string;
  userId: string;
  dailyBackups: DailyBackupItem[];
}) {
  const { pharmacyId, userId, dailyBackups } = params;
  const results: Array<{
    date: string;
    filename: string;
    status: 'uploaded' | 'duplicate' | 'failed';
    message?: string;
  }> = [];

  for (const item of dailyBackups) {
    try {
      const res = await uploadBackup({
        accessToken: null,
        env: {},
        pharmacyId,
        userId,
        backupData: item.backupData,
        filename: item.filename,
      });

      if ((res as any).isDuplicate) {
        results.push({ date: item.date, filename: item.filename, status: 'duplicate', message: 'duplicate' });
      } else {
        results.push({ date: item.date, filename: item.filename, status: 'uploaded', message: 'uploaded' });
      }
    } catch (e: any) {
      results.push({ date: item.date, filename: item.filename, status: 'failed', message: e?.message || 'failed' });
    }
  }

  const summary = {
    uploaded: results.filter(r => r.status === 'uploaded').length,
    duplicates: results.filter(r => r.status === 'duplicate').length,
    failed: results.filter(r => r.status === 'failed').length,
    details: results,
  };

  return summary;
}
