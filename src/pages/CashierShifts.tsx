import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useOfflineData } from "@/hooks/useOfflineData";
import { useCurrency } from "@/contexts/CurrencyContext";
import { CashierShift } from "@/db/db";
import { Plus, Clock, DollarSign, Users, Calendar, CreditCard, Wallet } from "lucide-react";
import CashierShiftDialog from "@/components/cashier/CashierShiftDialog";
import ShiftPrintActions from "@/components/cashier/ShiftPrintActions";
import PageHeader from "@/components/ui/PageHeader";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useAuth, UserRole } from "@/contexts/AuthContext";

const CashierShifts: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { user } = useAuth();
  const { formatPrice } = useCurrency();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedShift, setSelectedShift] = useState<CashierShift | undefined>();
  const [dialogMode, setDialogMode] = useState<"open" | "close">("open");

  const { 
    data: allShifts, 
    loading, 
    addOrUpdate: saveShift, 
    refresh 
  } = useOfflineData<CashierShift>("cashierShifts", "/api/cashier-shifts");

  // Filter shifts based on user role
  const shifts = user?.role === UserRole.PHARMACY_MANAGER 
    ? allShifts 
    : allShifts.filter(shift => shift.cashierId === parseInt(user?.id || "0"));

  const activeShift = shifts.find(shift => shift.status === 'open');
  const closedShifts = shifts.filter(shift => shift.status === 'closed').sort(
    (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
  );

  const handleOpenShift = () => {
    if (activeShift) {
      toast({
        title: t("common.error"),
        description: t("cashier_shifts.shiftAlreadyOpen"),
        variant: "destructive",
      });
      return;
    }
    setSelectedShift(undefined);
    setDialogMode("open");
    setDialogOpen(true);
  };

  const handleCloseShift = (shift: CashierShift) => {
    setSelectedShift(shift);
    setDialogMode("close");
    setDialogOpen(true);
  };

  const handleSaveShift = async (shiftData: Omit<CashierShift, "id">) => {
    try {
      console.log("Saving shift data:", shiftData);
      await saveShift(shiftData);
      setDialogOpen(false);
      await refresh();
      
      const action = dialogMode === "open" ? t("cashier_shifts.shiftOpened") : t("cashier_shifts.shiftClosed");
      toast({
        title: action,
        description: dialogMode === "open" 
          ? `${t("cashier_shifts.startingAmount")}: ${formatPrice(shiftData.startingCash)}`
          : `${t("cashier_shifts.endingAmount")}: ${formatPrice(shiftData.endingCash || 0)}`,
      });
    } catch (error) {
      console.error(`Error ${dialogMode === "open" ? "opening" : "closing"} shift:`, error);
      toast({
        title: t("common.error"),
        description: dialogMode === "open" 
          ? t("cashier_shifts.shiftOpenError")
          : t("cashier_shifts.shiftCloseError"),
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const calculateShiftDuration = (startDate: string, endDate?: string) => {
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date();
    const diffMs = end.getTime() - start.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${diffHours}س ${diffMinutes}د`;
  };

  // Updated to calculate difference based on cash sales only
  const calculateDifference = (startingCash: number, endingCash?: number, cashSales?: number) => {
    if (!endingCash) return 0;
    const expectedCash = startingCash + (cashSales || 0);
    return endingCash - expectedCash;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PageHeader 
          title={t("cashier_shifts.title")}
          subtitle={t("cashier_shifts.subtitle")}
        />
        <div className="flex items-center gap-2">
          <ShiftPrintActions shifts={shifts} />
          <Button onClick={handleOpenShift} disabled={!!activeShift}>
            <Plus className="h-4 w-4 mr-2" />
            {t("cashier_shifts.newShift")}
          </Button>
        </div>
      </div>

      {/* Active Shift Card */}
      {activeShift && (
        <Card className="border-green-200 bg-green-50 dark:bg-green-100">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-green-800 flex items-center gap-2">
                <Clock className="h-5 w-5" />
                {t("cashier_shifts.activeShift")}
              </CardTitle>
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                {t("cashier_shifts.open")}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-green-600" />
                <div>
                  <p className="text-sm text-muted-foreground">{t("cashier_shifts.cashier")}</p>
                  <p className="font-medium text-muted-foreground">{activeShift.cashierName}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-green-600" />
                <div>
                  <p className="text-sm text-muted-foreground">{t("cashier_shifts.startDate")}</p>
                  <p className="font-medium text-muted-foreground">{formatDate(activeShift.startDate)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-green-600" />
                <div>
                  <p className="text-sm text-muted-foreground">{t("cashier_shifts.startingCash")}</p>
                  <p className="font-medium text-muted-foreground">{formatPrice(activeShift.startingCash)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-green-600" />
                <div>
                  <p className="text-sm text-muted-foreground">إجمالي المبيعات</p>
                  <p className="font-medium text-muted-foreground">{formatPrice(activeShift.totalSales)}</p>
                </div>
              </div>
            </div>
            
            {/* Payment Methods Breakdown */}
            <div className="mt-4 p-4 bg-white/50 rounded-lg">
              <h4 className="font-medium mb-3 dark:text-black">تفاصيل المبيعات حسب طريقة الدفع:</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">المبيعات النقدية</p>
                    <p className="font-medium dark:text-black">{formatPrice(activeShift.cashSales || 0)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-blue-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">مبيعات البطاقة</p>
                    <p className="font-medium dark:text-black">{formatPrice(activeShift.cardSales || 0)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-purple-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">المحافظ الإلكترونية</p>
                    <p className="font-medium dark:text-black">{formatPrice(activeShift.ewalletSales || 0)}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <Button 
                variant="outline" 
                onClick={() => handleCloseShift(activeShift)}
                className="border-red-200 text-red-600 hover:bg-red-50"
              >
                {t("cashier_shifts.closeShift")}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Closed Shifts Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t("cashier_shifts.closedShifts")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("cashier_shifts.cashier")}</TableHead>
                <TableHead>{t("cashier_shifts.startDate")}</TableHead>
                <TableHead>{t("cashier_shifts.endDate")}</TableHead>
                <TableHead>{t("cashier_shifts.shiftDuration")}</TableHead>
                <TableHead>{t("cashier_shifts.startingCash")}</TableHead>
                <TableHead>{t("cashier_shifts.endingCash")}</TableHead>
                <TableHead>المبيعات النقدية</TableHead>
                <TableHead>البطاقة</TableHead>
                <TableHead>المحافظ</TableHead>
                <TableHead>الفارق</TableHead>
                <TableHead>{t("cashier_shifts.status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {closedShifts.map((shift) => {
                const difference = calculateDifference(shift.startingCash, shift.endingCash, shift.cashSales);
                return (
                  <TableRow key={shift.id}>
                    <TableCell className="font-medium">{shift.cashierName}</TableCell>
                    <TableCell>{formatDate(shift.startDate)}</TableCell>
                    <TableCell>
                      {shift.endDate ? formatDate(shift.endDate) : "-"}
                    </TableCell>
                    <TableCell>
                      {calculateShiftDuration(shift.startDate, shift.endDate)}
                    </TableCell>
                    <TableCell>{formatPrice(shift.startingCash)}</TableCell>
                    <TableCell>{shift.endingCash ? formatPrice(shift.endingCash) : "-"}</TableCell>
                    <TableCell>{formatPrice(shift.cashSales || 0)}</TableCell>
                    <TableCell>{formatPrice(shift.cardSales || 0)}</TableCell>
                    <TableCell>{formatPrice(shift.ewalletSales || 0)}</TableCell>
                    <TableCell>
                      <span className={difference >= 0 ? "text-green-600" : "text-red-600"}>
                        {difference >= 0 ? "+" : ""}{formatPrice(difference)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="bg-gray-100 text-gray-800">
                        {t("cashier_shifts.closed")}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
              {closedShifts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={11} className="text-center py-8 text-muted-foreground">
                    {t("cashier_shifts.noClosedShifts")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <CashierShiftDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        shift={selectedShift}
        onSave={handleSaveShift}
        mode={dialogMode}
      />
    </div>
  );
};

export default CashierShifts;
