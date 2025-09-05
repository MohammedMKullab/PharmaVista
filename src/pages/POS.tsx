import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import PageHeader from "@/components/ui/PageHeader";
import PageLoading from "@/components/ui/PageLoading";
import { useToast } from "@/hooks/use-toast";
import { saveSale } from "@/services/salesService";
import { Product } from "@/db/db";
import { usePOSData, useSaleTabs } from "@/components/pos/usePOSData";
import { useCurrency } from "@/contexts/CurrencyContext";
import ProductGrid from "@/components/pos/ProductGrid";
import CartSidebar from "@/components/pos/CartSidebar";
import ScannerModal from "@/components/pos/ScannerModal";
import SaleTabs from "@/components/pos/SaleTabs";
import SearchBar from "@/components/pos/SearchBar";
import CashierShiftDialog from "@/components/cashier/CashierShiftDialog";
import ShiftControls from "@/components/pos/ShiftControls";
import { useShiftState } from "@/components/pos/useShiftState";
// import { useCartState } from "@/components/pos/useCartState";

const POS: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { formatPrice } = useCurrency();

  const { products, customers, taxRate, loading } = usePOSData();
  const {
    activeSaleId,
    setActiveSaleId,
    saleTabs,
    setSaleTabs,
    activeSale,
    addSaleTab,
    removeSaleTab,
  } = useSaleTabs();

  const [scannerOpen, setScannerOpen] = useState(false);

  const {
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
  } = useShiftState();

  // const { addToCart , updateQuantity , removeFromCart} = useCartState(canStartSelling);
  useEffect(() => {
    // If no active shift exists, show dialog to open one
    if (!loading && !activeShift && !loadingCashier) {
      setShiftMode("open");
      setShiftDialogOpen(true);
    }
  }, [loading, activeShift, loadingCashier]);

  // Filter products based on search in active tab
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(activeSale.searchTerm.toLowerCase())
  );

  // Scanner functionality
  const handleScanResult = (scannedData: string) => {
    const product = products.find(
      (p) =>
        p.id.toString() === scannedData ||
        p.name.toLowerCase().includes(scannedData.toLowerCase())
    );

    if (product) {
      addToCart(product, "cans");
      toast({
        title: "Product scanned",
        description: `${product.name} added to cart`,
      });
    } else {
      toast({
        title: "Product not found",
        description: "Scanned product not found in inventory",
        variant: "destructive",
      });
    }
    setScannerOpen(false);
  };

  // Save sale tab for later
  const saveSaleTab = (tabId: string) => {
    toast({
      title: "Sale saved",
      description: `Sale ${tabId} has been saved for later`,
    });
  };

  // Update search term in active tab
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSaleTabs((tabs) =>
      tabs.map((tab) =>
        tab.id === activeSaleId ? { ...tab, searchTerm: e.target.value } : tab
      )
    );
  };

  // Update customer in active tab
  const handleCustomerChange = (customerId: string) => {
    setSaleTabs((tabs) =>
      tabs.map((tab) =>
        tab.id === activeSaleId ? { ...tab, customer: customerId } : tab
      )
    );
  };

  // Update payment method in active tab
  const setPaymentMethod = (method: string) => {
    setSaleTabs((tabs) =>
      tabs.map((tab) =>
        tab.id === activeSaleId ? { ...tab, paymentMethod: method } : tab
      )
    );
  };

  // Calculate totals for active cart
  const subtotal = activeSale.cart.reduce((sum, item) => sum + item.total, 0);
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  // Handle checkout for active tab with sales saving
  const handleCheckout = async () => {
    if (!canStartSelling) {
      toast({
        title: "لا يمكن البيع",
        description: "يجب فتح الصندوق أولاً لبدء البيع",
        variant: "destructive",
      });
      return;
    }

    const saleData = {
      date: new Date().toISOString().split("T")[0],
      customer: activeSale.customer,
      items: activeSale.cart,
      paymentMethod: activeSale.paymentMethod,
      subtotal,
      tax,
      total,
      cashierShiftId: activeShift?.id,
      createdAt: new Date().toISOString(),
    };

    try {
      await saveSale(saleData);
      await updateShiftSales(total, activeSale.paymentMethod);

      toast({
        title: "تمت العملية بنجاح",
        description: `المجموع: ${formatPrice(total)} - الدفع: ${
          activeSale.paymentMethod
        }`,
      });

      if (saleTabs.length > 1) {
        removeSaleTab(activeSaleId);
      } else {
        setActiveSaleId("1")
        setSaleTabs([
          {
            id: "1",
            customer: "",
            cart: [],
            paymentMethod: "cash",
            searchTerm: "",
          },
        ]);
      }
    } catch (error) {
      toast({
        title: "خطأ",
        description: "فشل في حفظ العملية",
        variant: "destructive",
      });
    }
  };

  const addToCart = (
    product: Product,
    quantityType: "cans" | "strips" | "pills" = "cans"
  ) => {
    if (!canStartSelling) {
      toast({
        title: "لا يمكن البيع",
        description: "يجب فتح الصندوق أولاً لبدء البيع",
        variant: "destructive",
      });
      return;
    }

    setSaleTabs((tabs) =>
      tabs.map((tab) => {
        if (tab.id !== activeSaleId) return tab;

        const existingItem = tab.cart.find(
          (item) => item.id === product.id && item.quantityType === quantityType
        );

        if (existingItem) {
          return {
            ...tab,
            cart: tab.cart.map((item) =>
              item.id === product.id && item.quantityType === quantityType
                ? {
                    ...item,
                    quantity: item.quantity + 1,
                    total: (item.quantity + 1) * item.price,
                  }
                : item
            ),
          };
        } else {
          let price = product.price;
          if (quantityType === "strips") {
            price = product.price / product.stripsNumber;
          } else if (quantityType === "pills") {
            price = product.price / product.stripsNumber / product.pillsNumber;
          }
          return {
            ...tab,
            cart: [
              ...tab.cart,
              {
                id: product.id,
                name: product.name,
                price: price,
                quantity: 1,
                quantityType,
                total: price,
              },
            ],
          };
        }
      })
    );
  };

  // Update cart item quantity in active tab
  const updateQuantity = (
    id: number,
    quantityType: "cans" | "strips" | "pills",
    change: number
  ) => {
    setSaleTabs((tabs) =>
      tabs.map((tab) => {
        if (tab.id !== activeSaleId) return tab;

        return {
          ...tab,
          cart: tab.cart.map((item) => {
            if (item.id === id && item.quantityType === quantityType) {
              const newQuantity = Math.max(1, item.quantity + change);
              return {
                ...item,
                quantity: newQuantity,
                total: newQuantity * item.price,
              };
            }
            return item;
          }),
        };
      })
    );
  };

  // Remove item from cart in active tab
  const removeFromCart = (
    id: number,
    quantityType: "cans" | "strips" | "pills"
  ) => {
    setSaleTabs((tabs) =>
      tabs.map((tab) => {
        if (tab.id !== activeSaleId) return tab;

        return {
          ...tab,
          cart: tab.cart.filter(
            (item) => !(item.id === id && item.quantityType === quantityType)
          ),
        };
      })
    );
  };

  if (loading) {
    return <PageLoading message={t("common.loadingPos")} />;
  }

  return (
    <div className="animate-fadeIn min-h-screen">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <PageHeader title={t("pos.title")} subtitle={t("pos.subtitle")} />

          {/* Shift Controls */}
          <ShiftControls
            activeShift={activeShift}
            shiftDialogOpen={shiftDialogOpen}
            setShiftDialogOpen={setShiftDialogOpen}
            shiftMode={shiftMode}
            setShiftMode={setShiftMode}
            handleOpenShift={handleOpenShift}
            handleCloseShift={handleCloseShift}
          />
        </div>

        {canStartSelling && (
          <>
            <SaleTabs
              activeSaleId={activeSaleId}
              setActiveSaleId={setActiveSaleId}
              saleTabs={saleTabs}
              addSaleTab={addSaleTab}
              removeSaleTab={removeSaleTab}
              saveSaleTab={saveSaleTab}
            />
            <div className="grid grid-cols-1 xl:grid-cols-6 gap-6">
              <div className="xl:col-span-4 space-y-4">
                <SearchBar
                  activeSale={activeSale}
                  customers={customers}
                  setScannerOpen={setScannerOpen}
                  handleSearchChange={handleSearchChange}
                  handleCustomerChange={handleCustomerChange}
                />
                <ProductGrid
                  filteredProducts={filteredProducts}
                  addToCart={addToCart}
                />
              </div>

              <div className="xl:col-span-2">
                <CartSidebar
                  cart={activeSale.cart}
                  paymentMethod={activeSale.paymentMethod}
                  subtotal={subtotal}
                  tax={tax}
                  total={total}
                  taxRate={taxRate}
                  updateQuantity={updateQuantity}
                  removeFromCart={removeFromCart}
                  setPaymentMethod={setPaymentMethod}
                  handleCheckout={handleCheckout}
                />
              </div>
            </div>
          </>
        )}

        <ScannerModal
          scannerOpen={scannerOpen}
          setScannerOpen={setScannerOpen}
          handleScanResult={handleScanResult}
        />

        <CashierShiftDialog
          open={shiftDialogOpen}
          onOpenChange={setShiftDialogOpen}
          shift={activeShift}
          onSave={shiftMode === "open" ? handleOpenShift : handleCloseShift}
          mode={shiftMode}
        />
      </div>
    </div>
  );
};

export default POS;

// import React, { useState, useEffect } from "react";
// import { useTranslation } from "react-i18next";
// import PageHeader from "@/components/ui/PageHeader";
// import PageLoading from "@/components/ui/PageLoading";
// import { useToast } from "@/hooks/use-toast";
// import { saveSale } from "@/services/salesService";
// import { Product, CashierShift } from "@/db/db";
// import { usePOSData, useSaleTabs } from "@/components/pos/usePOSData";
// import { useCurrency } from "@/contexts/CurrencyContext";
// import ProductGrid from "@/components/pos/ProductGrid";
// import CartSidebar from "@/components/pos/CartSidebar";
// import ScannerModal from "@/components/pos/ScannerModal";
// import { CartItem } from "@/components/pos/POSTypes";
// import SaleTabs from "@/components/pos/SaleTabs";
// import SearchBar from "@/components/pos/SearchBar";
// import CashierShiftDialog from "@/components/cashier/CashierShiftDialog";
// import { useOfflineData } from "@/hooks/useOfflineData";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { AlertCircle, Clock, DollarSign } from "lucide-react";

// const POS: React.FC = () => {
//   const { t } = useTranslation();
//   const { toast } = useToast();
//   const { formatPrice } = useCurrency();

//   const { products, customers, taxRate, loading } = usePOSData();
//   const {
//     activeSaleId,
//     setActiveSaleId,
//     saleTabs,
//     setSaleTabs,
//     activeSale,
//     addSaleTab,
//     removeSaleTab,
//   } = useSaleTabs();

//   const [scannerOpen, setScannerOpen] = useState(false);
//   const [shiftDialogOpen, setShiftDialogOpen] = useState(false);
//   const [shiftMode, setShiftMode] = useState<"open" | "close">("open");

//   // Get cashier shifts data
//   const {
//     data: cashierShifts,
//     loading: loadingCashier,
//     addOrUpdate: saveCashierShift,
//     refresh: refreshShifts,
//   } = useOfflineData<CashierShift>("cashierShifts", "/api/cashier-shifts");

//   // Find current active shift
//   const activeShift = cashierShifts.find((shift) => shift.status === "open");

//   // Check if cashier can start selling
//   const canStartSelling = !!activeShift;

//   useEffect(() => {
//     // If no active shift exists, show dialog to open one
//     if (!loading && !activeShift && !loadingCashier) {
//       setShiftMode("open");
//       setShiftDialogOpen(true);
//       // alert('sdfs')
//     }
//   }, [loading, activeShift, loadingCashier]);

//   // Handle opening a new shift
//   const handleOpenShift = async (shiftData: Omit<CashierShift, "id">) => {
//     try {
//       await saveCashierShift(shiftData);
//       setShiftDialogOpen(false);
//       await refreshShifts();
//       toast({
//         title: "تم فتح الصندوق بنجاح",
//         description: `تم بدء الوردية بمبلغ ${formatPrice(
//           shiftData.startingCash
//         )}`,
//       });
//     } catch (error) {
//       toast({
//         title: "خطأ",
//         description: "فشل في فتح الصندوق",
//         variant: "destructive",
//       });
//     }
//   };

//   // Handle closing current shift
//   const handleCloseShift = async (shiftData: Omit<CashierShift, "id">) => {
//     if (!activeShift) return;

//     try {
//       const updatedShift = {
//         ...activeShift,
//         ...shiftData,
//         endDate: new Date().toISOString(),
//         status: "closed" as const,
//         updatedAt: new Date().toISOString(),
//       };

//       await saveCashierShift(updatedShift);
//       setShiftDialogOpen(false);
//       await refreshShifts();

//       toast({
//         title: "تم إغلاق الصندوق بنجاح",
//         description: `تم إنهاء الوردية بمبلغ نهائي ${formatPrice(
//           shiftData.endingCash || 0
//         )}`,
//       });

//       // Clear all sale tabs when shift is closed
//       setSaleTabs([
//         {
//           id: "1",
//           customer: "",
//           cart: [],
//           paymentMethod: "cash",
//           searchTerm: "",
//         },
//       ]);
//     } catch (error) {
//       toast({
//         title: "خطأ",
//         description: "فشل في إغلاق الصندوق",
//         variant: "destructive",
//       });
//     }
//   };

//   // Update sale total in active shift when sale is completed
//   const updateShiftSales = async (saleTotal: number, paymentMethod: string) => {
//     if (!activeShift) return;

//     const updatedShift = {
//       ...activeShift,
//       totalSales: activeShift.totalSales + saleTotal,
//       totalCash:
//         paymentMethod === "cash"
//           ? activeShift.totalCash + saleTotal
//           : activeShift.totalCash,
//       totalCard:
//         paymentMethod === "card"
//           ? activeShift.totalCard + saleTotal
//           : activeShift.totalCard,
//       totalCredit:
//         paymentMethod === "credit"
//           ? activeShift.totalCredit + saleTotal
//           : activeShift.totalCredit,
//       updatedAt: new Date().toISOString(),
//     };

//     try {
//       await saveCashierShift(updatedShift);
//       await refreshShifts();
//     } catch (error) {
//       console.error("Error updating shift sales:", error);
//     }
//   };

//   // Filter products based on search in active tab
//   const filteredProducts = products.filter((product) =>
//     product.name.toLowerCase().includes(activeSale.searchTerm.toLowerCase())
//   );

//   // Scanner functionality
//   const handleScanResult = (scannedData: string) => {
//     const product = products.find(
//       (p) =>
//         p.id.toString() === scannedData ||
//         p.name.toLowerCase().includes(scannedData.toLowerCase())
//     );

//     if (product) {
//       addToCart(product, "cans");
//       toast({
//         title: "Product scanned",
//         description: `${product.name} added to cart`,
//       });
//     } else {
//       toast({
//         title: "Product not found",
//         description: "Scanned product not found in inventory",
//         variant: "destructive",
//       });
//     }
//     setScannerOpen(false);
//   };

//   // Save sale tab for later
//   const saveSaleTab = (tabId: string) => {
//     toast({
//       title: "Sale saved",
//       description: `Sale ${tabId} has been saved for later`,
//     });
//   };

//   // Update search term in active tab
//   const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setSaleTabs((tabs) =>
//       tabs.map((tab) =>
//         tab.id === activeSaleId ? { ...tab, searchTerm: e.target.value } : tab
//       )
//     );
//   };

//   // Update customer in active tab
//   const handleCustomerChange = (customerId: string) => {
//     setSaleTabs((tabs) =>
//       tabs.map((tab) =>
//         tab.id === activeSaleId ? { ...tab, customer: customerId } : tab
//       )
//     );
//   };

//   // Add product to cart in active tab with quantity type
//   const addToCart = (
//     product: Product,
//     quantityType: "cans" | "strips" | "pills" = "cans"
//   ) => {
//     if (!canStartSelling) {
//       toast({
//         title: "لا يمكن البيع",
//         description: "يجب فتح الصندوق أولاً لبدء البيع",
//         variant: "destructive",
//       });
//       return;
//     }

//     setSaleTabs((tabs) =>
//       tabs.map((tab) => {
//         if (tab.id !== activeSaleId) return tab;

//         const existingItem = tab.cart.find(
//           (item) => item.id === product.id && item.quantityType === quantityType
//         );

//         if (existingItem) {
//           return {
//             ...tab,
//             cart: tab.cart.map((item) =>
//               item.id === product.id && item.quantityType === quantityType
//                 ? {
//                     ...item,
//                     quantity: item.quantity + 1,
//                     total: (item.quantity + 1) * item.price,
//                   }
//                 : item
//             ),
//           };
//         } else {
//           let price = product.price;
//           if (quantityType === "strips") {
//             price = product.price / product.stripsNumber;
//           } else if (quantityType === "pills") {
//             price = product.price / product.stripsNumber / product.pillsNumber;
//           }
//           return {
//             ...tab,
//             cart: [
//               ...tab.cart,
//               {
//                 id: product.id,
//                 name: product.name,
//                 price: price,
//                 quantity: 1,
//                 quantityType,
//                 total: price,
//               },
//             ],
//           };
//         }
//       })
//     );
//   };

//   // Update cart item quantity in active tab
//   const updateQuantity = (
//     id: number,
//     quantityType: "cans" | "strips" | "pills",
//     change: number
//   ) => {
//     setSaleTabs((tabs) =>
//       tabs.map((tab) => {
//         if (tab.id !== activeSaleId) return tab;

//         return {
//           ...tab,
//           cart: tab.cart.map((item) => {
//             if (item.id === id && item.quantityType === quantityType) {
//               const newQuantity = Math.max(1, item.quantity + change);
//               return {
//                 ...item,
//                 quantity: newQuantity,
//                 total: newQuantity * item.price,
//               };
//             }
//             return item;
//           }),
//         };
//       })
//     );
//   };

//   // Remove item from cart in active tab
//   const removeFromCart = (
//     id: number,
//     quantityType: "cans" | "strips" | "pills"
//   ) => {
//     setSaleTabs((tabs) =>
//       tabs.map((tab) => {
//         if (tab.id !== activeSaleId) return tab;

//         return {
//           ...tab,
//           cart: tab.cart.filter(
//             (item) => !(item.id === id && item.quantityType === quantityType)
//           ),
//         };
//       })
//     );
//   };

//   // Update payment method in active tab
//   const setPaymentMethod = (method: string) => {
//     setSaleTabs((tabs) =>
//       tabs.map((tab) =>
//         tab.id === activeSaleId ? { ...tab, paymentMethod: method } : tab
//       )
//     );
//   };

//   // Calculate totals for active cart
//   const subtotal = activeSale.cart.reduce((sum, item) => sum + item.total, 0);
//   const tax = subtotal * taxRate;
//   const total = subtotal + tax;

//   // Handle checkout for active tab with sales saving
//   const handleCheckout = async () => {
//     if (!canStartSelling) {
//       toast({
//         title: "لا يمكن البيع",
//         description: "يجب فتح الصندوق أولاً لبدء البيع",
//         variant: "destructive",
//       });
//       return;
//     }

//     const saleData = {
//       date: new Date().toISOString().split("T")[0],
//       customer: activeSale.customer,
//       items: activeSale.cart,
//       paymentMethod: activeSale.paymentMethod,
//       subtotal,
//       tax,
//       total,
//       cashierShiftId: activeShift?.id,
//       createdAt: new Date().toISOString(),
//     };

//     try {
//       await saveSale(saleData);
//       await updateShiftSales(total, activeSale.paymentMethod);

//       toast({
//         title: "تمت العملية بنجاح",
//         description: `المجموع: ${formatPrice(total)} - الدفع: ${
//           activeSale.paymentMethod
//         }`,
//       });

//       if (saleTabs.length > 1) {
//         removeSaleTab(activeSaleId);
//       } else {
//         setSaleTabs([
//           {
//             id: "1",
//             customer: "",
//             cart: [],
//             paymentMethod: "cash",
//             searchTerm: "",
//           },
//         ]);
//       }
//     } catch (error) {
//       toast({
//         title: "خطأ",
//         description: "فشل في حفظ العملية",
//         variant: "destructive",
//       });
//     }
//   };

//   if (loading) {
//     return <PageLoading message={t("common.loadingPos")} />;
//   }

//   return (
//     <div className="animate-fadeIn min-h-screen">
//       <div className="space-y-4">
//         <div className="flex items-center justify-between">
//           <PageHeader title={t("pos.title")} subtitle={t("pos.subtitle")} />

//           {/* Shift Controls */}
//           <div className="flex items-center gap-4">
//             {activeShift ? (
//               <Card className="border-green-200 bg-green-50">
//                 <CardContent className="flex items-center gap-4 p-4">
//                   <div className="flex items-center gap-2">
//                     <Clock className="h-4 w-4 text-green-600" />
//                     <span className="text-sm font-medium text-green-800">
//                       الوردية مفتوحة
//                     </span>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <DollarSign className="h-4 w-4 text-green-600" />
//                     <span className="text-sm text-green-700">
//                       رصيد البداية: {formatPrice(activeShift.startingCash)}
//                     </span>
//                   </div>
//                   <Button
//                     variant="outline"
//                     size="sm"
//                     onClick={() => {
//                       setShiftMode("close");
//                       setShiftDialogOpen(true);
//                     }}
//                     className="border-red-200 text-red-600 hover:bg-red-50"
//                   >
//                     إغلاق الصندوق
//                   </Button>
//                 </CardContent>
//               </Card>
//             ) : (
//               <Card className="border-red-200 bg-red-50">
//                 <CardContent className="flex items-center gap-4 p-4">
//                   <AlertCircle className="h-4 w-4 text-red-600" />
//                   <span className="text-sm font-medium text-red-800">
//                     الصندوق مغلق - لا يمكن البيع
//                   </span>
//                   <Button
//                     size="sm"
//                     onClick={() => {
//                       setShiftMode("open");
//                       setShiftDialogOpen(true);
//                     }}
//                     className="bg-green-600 hover:bg-green-700"
//                   >
//                     فتح الصندوق
//                   </Button>
//                 </CardContent>
//               </Card>
//             )}
//           </div>
//         </div>

//         {canStartSelling && (
//           <>
//             <SaleTabs
//               activeSaleId={activeSaleId}
//               setActiveSaleId={setActiveSaleId}
//               saleTabs={saleTabs}
//               addSaleTab={addSaleTab}
//               removeSaleTab={removeSaleTab}
//               saveSaleTab={saveSaleTab}
//             />
//             <div className="grid grid-cols-1 xl:grid-cols-6 gap-6">
//               <div className="xl:col-span-4 space-y-4">
//                 <SearchBar
//                   activeSale={activeSale}
//                   customers={customers}
//                   setScannerOpen={setScannerOpen}
//                   handleSearchChange={handleSearchChange}
//                   handleCustomerChange={handleCustomerChange}
//                 />
//                 <ProductGrid
//                   filteredProducts={filteredProducts}
//                   addToCart={addToCart}
//                 />
//               </div>

//               <div className="xl:col-span-2">
//                 <CartSidebar
//                   cart={activeSale.cart}
//                   paymentMethod={activeSale.paymentMethod}
//                   subtotal={subtotal}
//                   tax={tax}
//                   total={total}
//                   taxRate={taxRate}
//                   updateQuantity={updateQuantity}
//                   removeFromCart={removeFromCart}
//                   setPaymentMethod={setPaymentMethod}
//                   handleCheckout={handleCheckout}
//                 />
//               </div>
//             </div>
//           </>
//         )}

//         <ScannerModal
//           scannerOpen={scannerOpen}
//           setScannerOpen={setScannerOpen}
//           handleScanResult={handleScanResult}
//         />

//         <CashierShiftDialog
//           open={shiftDialogOpen}
//           onOpenChange={setShiftDialogOpen}
//           shift={activeShift}
//           onSave={shiftMode === "open" ? handleOpenShift : handleCloseShift}
//           mode={shiftMode}
//         />
//       </div>
//     </div>
//   );
// };

// export default POS;
