import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Download, Upload, AlertTriangle, HardDrive, Info, Cloud, Trash2, 
  Clock, Settings, FileText, CheckCircle, XCircle, AlertCircle, RefreshCw
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { generateBackupData, uploadBackup, listCloudBackups, getBackupSchedule, upsertBackupSchedule, listBackupLogs, downloadCloudBackup, deleteCloudBackupFile } from '@/services/backupManagerService';
import { generateDailyBackupsData, uploadDailyBackups } from '@/services/backupDailyService';
import { db } from '@/db/db';

interface CloudBackup {
  id: string;
  filename: string;
  file_path: string;
  pharmacy_id: string;
  uploaded_by: string;
  file_size: number;
  checksum: string;
  created_at: string;
}

interface BackupSchedule {
  id: string;
  pharmacy_id: string;
  user_id: string;
  is_enabled: boolean;
  interval_type: 'daily' | 'weekly' | 'monthly';
  interval_days: number;
  last_backup_at: string | null;
  next_backup_at: string | null;
  created_at: string;
  updated_at: string;
}

interface BackupLog {
  id: string;
  pharmacy_id: string;
  user_id: string;
  operation_type: 'upload' | 'download' | 'delete' | 'scheduled_upload';
  filename: string | null;
  file_size: number | null;
  status: 'success' | 'failed' | 'duplicate';
  error_message: string | null;
  metadata: any;
  created_at: string;
}

const BackupSettings: React.FC = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isCloudExporting, setIsCloudExporting] = useState(false);
  const [isCloudImporting, setIsCloudImporting] = useState(false);
  const [cloudBackups, setCloudBackups] = useState<CloudBackup[]>([]);
  const [isLoadingBackups, setIsLoadingBackups] = useState(false);
  const [backupSchedule, setBackupSchedule] = useState<BackupSchedule | null>(null);
  const [backupLogs, setBackupLogs] = useState<BackupLog[]>([]);
  const [isLoadingSchedule, setIsLoadingSchedule] = useState(false);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);
  
  // Schedule form state
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [intervalType, setIntervalType] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [intervalDays, setIntervalDays] = useState(1);

  const [dateStart, setDateStart] = useState<string>('');
  const [dateEnd, setDateEnd] = useState<string>('');
  const [preparedDaily, setPreparedDaily] = useState<any[]>([]);
  const [selectedDates, setSelectedDates] = useState<Record<string, boolean>>({});
  const [isPreparing, setIsPreparing] = useState(false);
  const [isUploadingSelected, setIsUploadingSelected] = useState(false);
  const [isUpdatingSelected, setIsUpdatingSelected] = useState(false);

  const { toast } = useToast();
  const { user } = useAuth();

  // Load all data
  useEffect(() => {
    if (user) {
      loadCloudBackups();
      loadBackupSchedule();
      loadBackupLogs();
    }
  }, [user]);

  const loadCloudBackups = async () => {
    if (!user) return;
    
    setIsLoadingBackups(true);
    try {
      const backups = await listCloudBackups(user.pharmacy_id);
      setCloudBackups(backups);
    } catch (error) {
      console.error('Failed to load cloud backups:', error);
      toast({
        title: "خطأ",
        description: "فشل في تحميل النسخ الاحتياطية السحابية",
        variant: "destructive",
      });
    } finally {
      setIsLoadingBackups(false);
    }
  };

  const loadBackupSchedule = async () => {
    if (!user) return;
    
    setIsLoadingSchedule(true);
    try {
      const schedule = await getBackupSchedule(user.pharmacy_id);
      setBackupSchedule(schedule);
      
      if (schedule) {
        setScheduleEnabled(schedule.is_enabled);
        setIntervalType(schedule.interval_type);
        setIntervalDays(schedule.interval_days);
      }
    } catch (error) {
      console.error('Failed to load backup schedule:', error);
      toast({
        title: "خطأ",
        description: "فشل في تحميل جدولة النسخ الاحتياطية",
        variant: "destructive",
      });
    } finally {
      setIsLoadingSchedule(false);
    }
  };

  const loadBackupLogs = async () => {
    if (!user) return;
    
    setIsLoadingLogs(true);
    try {
      const logs = await listBackupLogs(user.pharmacy_id, 20);
      setBackupLogs(logs);
    } catch (error) {
      console.error('Failed to load backup logs:', error);
      toast({
        title: "خطأ",
        description: "فشل في تحميل سجل النسخ الاحتياطية",
        variant: "destructive",
      });
    } finally {
      setIsLoadingLogs(false);
    }
  };

  const saveBackupSchedule = async () => {
    if (!user) return;
    
    setIsSavingSchedule(true);
    try {
      const schedule = await upsertBackupSchedule({
        pharmacyId: user.pharmacy_id,
        userId: user.id,
        is_enabled: scheduleEnabled,
        interval_type: intervalType,
        interval_days: intervalDays
      });

      setBackupSchedule(schedule);
      toast({
        title: "نجح",
        description: "تم حفظ إعدادات الجدولة بنجاح",
      });
    } catch (error) {
      console.error('Failed to save backup schedule:', error);
      toast({
        title: "خطأ",
        description: "فشل في حفظ إعدادات الجدولة",
        variant: "destructive",
      });
    } finally {
      setIsSavingSchedule(false);
    }
  };

  const exportData = async () => {
    setIsExporting(true);
    try {
      if (!user) throw new Error('User not found');
      const backupData = await generateBackupData(user.pharmacy_id, user.email);
     
      const dataStr = JSON.stringify(backupData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `pharmacy-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast({
        title: "نجح",
        description: "تم تصدير البيانات بنجاح",
      });
    } catch (error) {
      console.error('Export error:', error);
      toast({
        title: "خطأ",
        description: "فشل في تصدير البيانات",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const exportToCloud = async () => {
    if (!user) {
      toast({
        title: "خطأ",
        description: "يجب تسجيل الدخول للرفع إلى السحابة",
        variant: "destructive",
      });
      return;
    }
    setIsCloudExporting(true);
    try {
      const dailyBackups = await generateDailyBackupsData(user.pharmacy_id, user.email);

      if (dailyBackups.length === 0) {
        toast({
          title: "لا توجد بيانات",
          description: "لا توجد بيانات ليتم رفعها حسب الأيام",
          variant: "default",
        });
        return;
      }

      const summary = await uploadDailyBackups({
        pharmacyId: user.pharmacy_id,
        userId: user.id,
        dailyBackups,
      });

      const desc = `تم رفع ${summary.uploaded} يوم${summary.uploaded !== 1 ? 'اً' : ''}، مكررة: ${summary.duplicates}, فاشلة: ${summary.failed}`;
      toast({
        title: "انتهى الرفع اليومي",
        description: desc,
        variant: summary.failed > 0 ? "destructive" : "default",
      });

      loadCloudBackups();
      loadBackupLogs();
    } catch (error) {
      console.error('Export to cloud error:', error);
      toast({
        title: "خطأ",
        description: "فشل في رفع البيانات إلى السحابة",
        variant: "destructive",
      });
    } finally {
      setIsCloudExporting(false);
    }
  };

  const importFromCloud = async (filename: string) => {
    setIsCloudImporting(true);
    try {
      const { data: backupData } = await downloadCloudBackup({
        filename,
        pharmacyId: user!.pharmacy_id,
        userId: user!.id,
      });

      // Clear existing data
      await db.transaction('rw', [
        db.products, db.customers, db.suppliers, db.categories,
        db.pharmaceuticalForms, db.effectiveMaterials, db.purchases,
        db.expenses, db.users, db.cashierShifts,
        db.sales, db.payments
      ], async () => {
        await db.products.clear();
        await db.customers.clear();
        await db.suppliers.clear();
        await db.categories.clear();
        await db.pharmaceuticalForms.clear();
        await db.effectiveMaterials.clear();
        await db.purchases.clear();
        await db.expenses.clear();
        await db.users.clear();
        await db.cashierShifts.clear();
        await db.sales.clear();
        await db.payments.clear();
      });

      // Import new data
      await db.transaction('rw', [
        db.products, db.customers, db.suppliers, db.categories,
        db.pharmaceuticalForms, db.effectiveMaterials, db.purchases,
        db.expenses, db.users, db.cashierShifts,
        db.sales, db.payments
      ], async () => {
        if (backupData.data.products?.length) {
          await db.products.bulkAdd(backupData.data.products);
        }
        if (backupData.data.customers?.length) {
          await db.customers.bulkAdd(backupData.data.customers);
        }
        if (backupData.data.suppliers?.length) {
          await db.suppliers.bulkAdd(backupData.data.suppliers);
        }
        if (backupData.data.categories?.length) {
          await db.categories.bulkAdd(backupData.data.categories);
        }
        if (backupData.data.pharmaceuticalForms?.length) {
          await db.pharmaceuticalForms.bulkAdd(backupData.data.pharmaceuticalForms);
        }
        if (backupData.data.effectiveMaterials?.length) {
          await db.effectiveMaterials.bulkAdd(backupData.data.effectiveMaterials);
        }
        if (backupData.data.purchases?.length) {
          await db.purchases.bulkAdd(backupData.data.purchases);
        }
        if (backupData.data.expenses?.length) {
          await db.expenses.bulkAdd(backupData.data.expenses);
        }
        if (backupData.data.users?.length) {
          await db.users.bulkAdd(backupData.data.users);
        }
        if (backupData.data.cashierShifts?.length) {
          await db.cashierShifts.bulkAdd(backupData.data.cashierShifts);
        }
        if (backupData.data.sales?.length) {
          await db.sales.bulkAdd(backupData.data.sales);
        }
        if (backupData.data.payments?.length) {
          await db.payments.bulkAdd(backupData.data.payments);
        }
      });

      toast({
        title: "نجح",
        description: "تم استيراد البيانات من السحابة بنجاح",
        variant: "default",
      });

      loadBackupLogs();
      
      // Refresh the page to ensure all components re-render with new data
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      console.error('Import from cloud error:', error);
      toast({
        title: "خطأ",
        description: "فشل في استيراد البيانات من السحابة",
        variant: "destructive",
      });
    } finally {
      setIsCloudImporting(false);
    }
  };

  const deleteCloudBackup = async (filename: string) => {
    try {
      await deleteCloudBackupFile({
        filename,
        pharmacyId: user!.pharmacy_id,
        userId: user!.id,
      });

      toast({
        title: "نجح",
        description: "تم حذف النسخة الاحتياطية السحابية بنجاح",
        variant: "default",
      });

      loadCloudBackups();
      loadBackupLogs();
    } catch (error) {
      console.error('Delete cloud backup error:', error);
      toast({
        title: "خطأ",
        description: "فشل في حذف النسخة الاحتياطية السحابية",
        variant: "destructive",
      });
    }
  };

  const importData = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const text = await file.text();
      const backupData = JSON.parse(text);

      // Handle both old and new backup formats
      const data = backupData.data || backupData;

      // Clear existing data
      await db.transaction('rw', [
        db.products, db.customers, db.suppliers, db.categories,
        db.pharmaceuticalForms, db.effectiveMaterials, db.purchases,
        db.expenses, db.users, db.cashierShifts,
        db.sales, db.payments
      ], async () => {
        await db.products.clear();
        await db.customers.clear();
        await db.suppliers.clear();
        await db.categories.clear();
        await db.pharmaceuticalForms.clear();
        await db.effectiveMaterials.clear();
        await db.purchases.clear();
        await db.expenses.clear();
        await db.users.clear();
        await db.cashierShifts.clear();
        await db.sales.clear();
        await db.payments.clear();
      });

      // Import new data
      await db.transaction('rw', [
        db.products, db.customers, db.suppliers, db.categories,
        db.pharmaceuticalForms, db.effectiveMaterials, db.purchases,
        db.expenses, db.users, db.cashierShifts,
        db.sales, db.payments
      ], async () => {
        if (data.products?.length) {
          await db.products.bulkAdd(data.products);
        }
        if (data.customers?.length) {
          await db.customers.bulkAdd(data.customers);
        }
        if (data.suppliers?.length) {
          await db.suppliers.bulkAdd(data.suppliers);
        }
        if (data.categories?.length) {
          await db.categories.bulkAdd(data.categories);
        }
        if (data.pharmaceuticalForms?.length) {
          await db.pharmaceuticalForms.bulkAdd(data.pharmaceuticalForms);
        }
        if (data.effectiveMaterials?.length) {
          await db.effectiveMaterials.bulkAdd(data.effectiveMaterials);
        }
        if (data.purchases?.length) {
          await db.purchases.bulkAdd(data.purchases);
        }
        if (data.expenses?.length) {
          await db.expenses.bulkAdd(data.expenses);
        }
        if (data.users?.length) {
          await db.users.bulkAdd(data.users);
        }
        if (data.cashierShifts?.length) {
          await db.cashierShifts.bulkAdd(data.cashierShifts);
        }
        if (data.sales?.length) {
          await db.sales.bulkAdd(data.sales);
        }
        if (data.payments?.length) {
          await db.payments.bulkAdd(data.payments);
        }
      });

      toast({
        title: "نجح",
        description: "تم استيراد البيانات بنجاح",
        variant: "default",
      });

      // Reset file input
      event.target.value = '';
      
      // Refresh page after a short delay
      setTimeout(() => {
        window.location.reload();
      }, 1000);

    } catch (error) {
      console.error('Import error:', error);
      toast({
        title: "خطأ",
        description: "فشل في استيراد البيانات. يرجى فحص صيغة الملف.",
        variant: "destructive",
      });
    } finally {
      setIsImporting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'duplicate':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      default:
        return <Info className="h-4 w-4 text-gray-500" />;
    }
  };

  const getOperationTypeText = (type: string) => {
    switch (type) {
      case 'upload': return 'رفع';
      case 'download': return 'تحميل';
      case 'delete': return 'حذف';
      case 'scheduled_upload': return 'رفع مجدول';
      default: return type;
    }
  };

  const getIntervalText = () => {
    switch (intervalType) {
      case 'daily': return `كل ${intervalDays} يوم`;
      case 'weekly': return `كل ${intervalDays} أسبوع`;
      case 'monthly': return `كل ${intervalDays} شهر`;
      default: return '';
    }
  };

  // Daily backups: prepare, upload selected, update selected
  const prepareDaily = async () => {
    if (!user) return;
    setIsPreparing(true);
    try {
      const daily = await generateDailyBackupsData(user.pharmacy_id, user.email, {
        startDate: dateStart || undefined,
        endDate: dateEnd || undefined,
      });
      setPreparedDaily(daily);
      const initialSel: Record<string, boolean> = {};
      daily.forEach((it: any) => { initialSel[it.date] = true; });
      setSelectedDates(initialSel);
      toast({ title: 'تم التحضير', description: `تم تجهيز ${daily.length} يومًا.` });
    } catch (e) {
      toast({ title: 'خطأ', description: 'فشل في تجهيز الأيام', variant: 'destructive' });
    } finally {
      setIsPreparing(false);
    }
  };

  const selectedItems = preparedDaily.filter((it: any) => selectedDates[it.date]);

  const uploadSelectedDays = async () => {
    if (!user) return;
    const existingSet = new Set(cloudBackups.map(b => b.filename));
    const toUpload = selectedItems.filter((it: any) => !existingSet.has(it.filename));
    if (toUpload.length === 0) {
      toast({ title: 'لا يوجد جديد', description: 'كل الأيام المحددة مرفوعة مسبقاً' });
      return;
    }
    setIsUploadingSelected(true);
    try {
      const summary = await uploadDailyBackups({
        pharmacyId: user.pharmacy_id,
        userId: user.id,
        dailyBackups: toUpload,
      });
      toast({
        title: 'اكتمل الرفع',
        description: `تم رفع ${summary.uploaded}، مكررة: ${summary.duplicates}, فاشلة: ${summary.failed}`,
        variant: summary.failed > 0 ? 'destructive' : 'default',
      });
      await loadCloudBackups();
      await loadBackupLogs();
    } catch (e) {
      toast({ title: 'خطأ', description: 'فشل في الرفع', variant: 'destructive' });
    } finally {
      setIsUploadingSelected(false);
    }
  };

  const updateSelectedDays = async () => {
    if (!user) return;
    const existingSet = new Set(cloudBackups.map(b => b.filename));
    const toUpdate = selectedItems.filter((it: any) => existingSet.has(it.filename));
    if (toUpdate.length === 0) {
      toast({ title: 'لا يوجد ما يُحدّث', description: 'اختر أياماً مرفوعة مسبقاً' });
      return;
    }
    setIsUpdatingSelected(true);
    try {
      await Promise.all(toUpdate.map((it: any) => deleteCloudBackupFile({ filename: it.filename, pharmacyId: user.pharmacy_id, userId: user.id })));
      const summary = await uploadDailyBackups({
        pharmacyId: user.pharmacy_id,
        userId: user.id,
        dailyBackups: toUpdate,
      });
      toast({
        title: 'تم التحديث',
        description: `تم تحديث ${summary.uploaded} يومًا. فاشلة: ${summary.failed}`,
        variant: summary.failed > 0 ? 'destructive' : 'default',
      });
      await loadCloudBackups();
      await loadBackupLogs();
    } catch (e) {
      toast({ title: 'خطأ', description: 'فشل في تحديث الأيام المحددة', variant: 'destructive' });
    } finally {
      setIsUpdatingSelected(false);
    }
  };

  const toggleSelect = (date: string, checked: boolean) => {
    setSelectedDates(prev => ({ ...prev, [date]: checked }));
  };

  const selectAll = (checked: boolean) => {
    const all: Record<string, boolean> = {};
    preparedDaily.forEach((it: any) => { all[it.date] = checked; });
    setSelectedDates(all);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <HardDrive className="h-5 w-5" />
            <span>النسخ الاحتياطي والاستعادة</span>
          </CardTitle>
          <CardDescription>
            قم بتصدير بياناتك إلى ملفات أو التخزين السحابي، واستعد من النسخ الاحتياطية السابقة.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="manual" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="manual">النسخ اليدوي</TabsTrigger>
              <TabsTrigger value="schedule">الجدولة التلقائية</TabsTrigger>
              <TabsTrigger value="cloud">السحابة</TabsTrigger>
              <TabsTrigger value="logs">السجلات</TabsTrigger>
            </TabsList>
            
            <TabsContent value="manual" className="space-y-6">
              {/* Export Section */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Download className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-medium">تصدير البيانات</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  قم بتحميل بيانات الصيدلية كملف JSON أو رفعها إلى السحابة.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Button 
                    onClick={exportData} 
                    disabled={isExporting}
                    variant="outline"
                  >
                    <HardDrive className="mr-2 h-4 w-4" />
                    {isExporting ? 'جاري التصدير...' : 'تصدير إلى ملف محلي'}
                  </Button>
                  <Button 
                    onClick={exportToCloud} 
                    disabled={isCloudExporting || !user}
                  >
                    <Cloud className="mr-2 h-4 w-4" />
                    {isCloudExporting ? 'جاري الرفع...' : 'تصدير إلى السحابة'}
                  </Button>
                </div>
              </div>

              {/* Import Section */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Upload className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-medium">استيراد البيانات</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  قم برفع ملف JSON من جهازك أو استيراد من النسخ السحابية.
                </p>
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6">
                  <input
                    type="file"
                    accept=".json"
                    onChange={importData}
                    disabled={isImporting}
                    className="w-full text-sm text-muted-foreground
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-full file:border-0
                      file:text-sm file:font-semibold
                      file:bg-primary file:text-primary-foreground
                      hover:file:bg-primary/90
                      file:disabled:opacity-50 file:disabled:cursor-not-allowed"
                  />
                  {isImporting && (
                    <p className="text-sm text-muted-foreground mt-2">
                      جاري استيراد البيانات، يرجى الانتظار...
                    </p>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="schedule" className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Clock className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-medium">الجدولة التلقائية</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  قم بإعداد النسخ الاحتياطي التلقائي بناءً على الفترة الزمنية المحددة.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="schedule-enabled">تفعيل النسخ التلقائي</Label>
                      <Switch
                        id="schedule-enabled"
                        checked={scheduleEnabled}
                        onCheckedChange={setScheduleEnabled}
                        disabled={isLoadingSchedule}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="interval-type">نوع الفترة</Label>
                      <Select 
                        value={intervalType} 
                        onValueChange={(value: 'daily' | 'weekly' | 'monthly') => setIntervalType(value)}
                        disabled={!scheduleEnabled || isLoadingSchedule}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily">يومي</SelectItem>
                          <SelectItem value="weekly">أسبوعي</SelectItem>
                          <SelectItem value="monthly">شهري</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="interval-days">
                        عدد {intervalType === 'daily' ? 'الأيام' : intervalType === 'weekly' ? 'الأسابيع' : 'الأشهر'}
                      </Label>
                      <Input
                        id="interval-days"
                        type="number"
                        min="1"
                        max={intervalType === 'daily' ? 30 : intervalType === 'weekly' ? 12 : 12}
                        value={intervalDays}
                        onChange={(e) => setIntervalDays(parseInt(e.target.value) || 1)}
                        disabled={!scheduleEnabled || isLoadingSchedule}
                      />
                    </div>
                    
                    <Button 
                      onClick={saveBackupSchedule}
                      disabled={isSavingSchedule || isLoadingSchedule}
                      className="w-full"
                    >
                      <Settings className="mr-2 h-4 w-4" />
                      {isSavingSchedule ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
                    </Button>
                  </div>
                  
                  <div className="space-y-4">
                    {backupSchedule && (
                      <Card>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm">حالة الجدولة الحالية</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm">الحالة:</span>
                            <Badge variant={backupSchedule.is_enabled ? 'default' : 'secondary'}>
                              {backupSchedule.is_enabled ? 'مفعل' : 'معطل'}
                            </Badge>
                          </div>
                          {backupSchedule.is_enabled && (
                            <>
                              <div className="flex items-center justify-between">
                                <span className="text-sm">التكرار:</span>
                                <span className="text-sm font-medium">{getIntervalText()}</span>
                              </div>
                              {backupSchedule.last_backup_at && (
                                <div className="flex items-center justify-between">
                                  <span className="text-sm">آخر نسخة:</span>
                                  <span className="text-sm">
                                    {new Date(backupSchedule.last_backup_at).toLocaleDateString('ar')}
                                  </span>
                                </div>
                              )}
                              {backupSchedule.next_backup_at && (
                                <div className="flex items-center justify-between">
                                  <span className="text-sm">النسخة القادمة:</span>
                                  <span className="text-sm">
                                    {new Date(backupSchedule.next_backup_at).toLocaleDateString('ar')}
                                  </span>
                                </div>
                              )}
                            </>
                          )}
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="cloud" className="space-y-6">
              {user && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Cloud className="h-5 w-5 text-primary" />
                      <h3 className="text-lg font-medium">النسخ السحابية</h3>
                    </div>
                    <Button
                      onClick={loadCloudBackups}
                      disabled={isLoadingBackups}
                      variant="outline"
                      size="sm"
                    >
                      <RefreshCw className={`mr-2 h-4 w-4 ${isLoadingBackups ? 'animate-spin' : ''}`} />
                      {isLoadingBackups ? 'جاري التحميل...' : 'تحديث'}
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    إدارة ملفات النسخ الاحتياطية المخزنة سحابياً. يتم منع النسخ المكررة تلقائياً.
                  </p>

                  <div className="space-y-3 border rounded-lg p-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <Label htmlFor="daily-start">من تاريخ</Label>
                        <Input id="daily-start" type="date" value={dateStart} onChange={(e) => setDateStart(e.target.value)} />
                      </div>
                      <div>
                        <Label htmlFor="daily-end">إلى تاريخ</Label>
                        <Input id="daily-end" type="date" value={dateEnd} onChange={(e) => setDateEnd(e.target.value)} />
                      </div>
                      <div className="flex items-end">
                        <Button onClick={prepareDaily} disabled={isPreparing || !user} className="w-full">
                          {isPreparing ? 'جاري التحضير...' : 'تحضير الأيام'}
                        </Button>
                      </div>
                    </div>

                    {preparedDaily.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Checkbox id="select-all-days" checked={preparedDaily.every((it: any) => selectedDates[it.date])} onCheckedChange={(v: any) => selectAll(!!v)} />
                            <Label htmlFor="select-all-days">تحديد الكل</Label>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={uploadSelectedDays} disabled={isUploadingSelected || !selectedItems.length}>
                              {isUploadingSelected ? 'جاري الرفع...' : 'رفع المحدد (الجديدة فقط)'}
                            </Button>
                            <Button size="sm" variant="secondary" onClick={updateSelectedDays} disabled={isUpdatingSelected || !selectedItems.length}>
                              {isUpdatingSelected ? 'جاري التحديث...' : 'تحديث المحدد'}
                            </Button>
                          </div>
                        </div>
                        <div className="max-h-56 overflow-y-auto space-y-1">
                          {preparedDaily.map((item: any) => {
                            const exists = cloudBackups.some(b => b.filename === item.filename);
                            return (
                              <div key={item.date} className="flex items-center justify-between p-2 border rounded">
                                <div className="flex items-center gap-2">
                                  <Checkbox id={`day-${item.date}`} checked={!!selectedDates[item.date]} onCheckedChange={(v: any) => toggleSelect(item.date, !!v)} />
                                  <Label htmlFor={`day-${item.date}`} className="text-sm">
                                    {item.date}
                                  </Label>
                                </div>
                                <Badge variant={exists ? 'secondary' : 'default'}>
                                  {exists ? 'مرفوع سابقاً' : 'جديد'}
                                </Badge>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {cloudBackups.length === 0 ? (
                    <div className="text-center p-6 border rounded-lg">
                      <Cloud className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">
                        {isLoadingBackups ? 'جاري تحميل النسخ الاحتياطية...' : 'لم يتم العثور على نسخ احتياطية سحابية'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {cloudBackups.map((backup) => (
                        <div key={backup.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1">
                            <p className="text-sm font-medium">{backup.filename}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(backup.created_at).toLocaleString('ar')} • {Math.round(backup.file_size / 1024)} كيلوبايت
                            </p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button
                              onClick={() => importFromCloud(backup.filename)}
                              disabled={isCloudImporting}
                              size="sm"
                              variant="outline"
                            >
                              {isCloudImporting ? 'جاري الاستيراد...' : 'استيراد'}
                            </Button>
                            <Button
                              onClick={() => deleteCloudBackup(backup.filename)}
                              size="sm"
                              variant="destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="logs" className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-medium">سجل العمليات</h3>
                  </div>
                  <Button
                    onClick={loadBackupLogs}
                    disabled={isLoadingLogs}
                    variant="outline"
                    size="sm"
                  >
                    <RefreshCw className={`mr-2 h-4 w-4 ${isLoadingLogs ? 'animate-spin' : ''}`} />
                    {isLoadingLogs ? 'جاري التحميل...' : 'تحديث'}
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  سجل بجميع عمليات النسخ الاحتياطي المنفذة.
                </p>
                
                {backupLogs.length === 0 ? (
                  <div className="text-center p-6 border rounded-lg">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">
                      {isLoadingLogs ? 'جاري تحميل السجلات...' : 'لا توجد سجلات متاحة'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto">
                    {backupLogs.map((log) => (
                      <div key={log.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          {getStatusIcon(log.status)}
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-medium">
                                {getOperationTypeText(log.operation_type)}
                              </span>
                              <Badge variant={
                                log.status === 'success' ? 'default' : 
                                log.status === 'failed' ? 'destructive' : 'secondary'
                              }>
                                {log.status === 'success' ? 'نجح' : 
                                 log.status === 'failed' ? 'فشل' : 'مكرر'}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {log.filename && `${log.filename} • `}
                              {new Date(log.created_at).toLocaleString('ar')}
                              {log.file_size && ` • ${Math.round(log.file_size / 1024)} كيلوبايت`}
                            </p>
                            {log.error_message && (
                              <p className="text-xs text-red-500 mt-1">
                                {log.error_message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>

          {/* Warning Section */}
          <div className="flex items-start space-x-3 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded mt-6">
            <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-yellow-800">ملاحظات مهمة:</p>
              <ul className="mt-1 text-yellow-700 space-y-1">
                <li>• استيراد البيانات سيحل محل جميع البيانات الموجودة</li>
                <li>• قم دائماً بتصدير بياناتك الحالية قبل الاستيراد</li>
                <li>• يتم منع النسخ المكررة في السحابة تلقائياً</li>
                <li>• قم بحفظ ملفات النسخ الاحتياطي بشكل آمن</li>
                <li>• النسخ المجدولة تعمل حسب الأوقات المحددة</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BackupSettings;