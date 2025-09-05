import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useOfflineData } from "@/hooks/useOfflineData";
import { CashierShift } from "@/db/db";
import { useCurrency } from "@/contexts/CurrencyContext";

export const useShiftState = () => {
  const { toast } = useToast();
  const { formatPrice } = useCurrency();
  const [shiftDialogOpen, setShiftDialogOpen] = useState(false);
  const [shiftMode, setShiftMode] = useState<"open" | "close">("open");

  // Get cashier shifts data
  const {
    data: cashierShifts,
    loading: loadingCashier,
    addOrUpdate: saveCashierShift,
    refresh: refreshShifts,
  } = useOfflineData<CashierShift>("cashierShifts", "/api/cashier-shifts");

  // Find current active shift
  const activeShift = cashierShifts.find((shift) => shift.status === "open");

  // Check if cashier can start selling
  const canStartSelling = !!activeShift;

  useEffect(() => {
    // If no active shift exists, show dialog to open one
    if (!loadingCashier && !activeShift) {
      setShiftMode("open");
      setShiftDialogOpen(true);
    }
  }, [loadingCashier, activeShift]);

  // Handle opening a new shift
  const handleOpenShift = async (shiftData: Omit<CashierShift, "id">) => {
    try {
      await saveCashierShift(shiftData);
      setShiftDialogOpen(false);
      await refreshShifts();
      toast({
        title: "Shift opened successfully",
        description: `Started shift with ${formatPrice(shiftData.startingCash)}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to open shift",
        variant: "destructive",
      });
    }
  };

  // Handle closing current shift
  const handleCloseShift = async (shiftData: Omit<CashierShift, "id">) => {
    if (!activeShift) return;

    try {
      const updatedShift = {
        ...activeShift,
        ...shiftData,
        endDate: new Date().toISOString(),
        status: "closed" as const,
        updatedAt: new Date().toISOString(),
      };

      await saveCashierShift(updatedShift);
      setShiftDialogOpen(false);
      await refreshShifts();

      toast({
        title: "Shift closed successfully",
        description: `Ended shift with final balance ${formatPrice(shiftData.endingCash || 0)}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to close shift",
        variant: "destructive",
      });
    }
  };

  // Update sale total in active shift when sale is completed
  const updateShiftSales = async (saleTotal: number, paymentMethod: string) => {
    if (!activeShift) return;

    const updatedShift = {
      ...activeShift,
      totalSales: activeShift.totalSales + saleTotal,
      cashSales:
        paymentMethod === "cash"
          ? (activeShift.cashSales || 0) + saleTotal
          : activeShift.cashSales || 0,
      cardSales:
        paymentMethod === "card"
          ? (activeShift.cardSales || 0) + saleTotal
          : activeShift.cardSales || 0,
      ewalletSales:
        paymentMethod === "ewallet"
          ? (activeShift.ewalletSales || 0) + saleTotal
          : activeShift.ewalletSales || 0,
      updatedAt: new Date().toISOString(),
    };

    try {
      await saveCashierShift(updatedShift);
      await refreshShifts();
    } catch (error) {
      console.error("Error updating shift sales:", error);
    }
  };

  return {
    activeShift,
    loadingCashier,
    canStartSelling,
    shiftDialogOpen,
    setShiftDialogOpen,
    shiftMode,
    setShiftMode,
    handleOpenShift,
    handleCloseShift,
    updateShiftSales,
  };
}; 