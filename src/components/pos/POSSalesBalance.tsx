
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditCard, Smartphone, DollarSign } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useOfflineData } from "@/hooks/useOfflineData";
import { Sale } from "@/db/db";

const POSSalesBalance: React.FC = () => {
  const { formatPrice } = useCurrency();
  const { data: sales } = useOfflineData<Sale>("sales", "/api/sales");

  // Calculate today's sales by payment method
  const today = new Date().toISOString().split('T')[0];
  const todaySales = sales?.filter(sale => 
    sale.date.startsWith(today)
  ) || [];

  const cashSales = todaySales
    .filter(sale => sale.paymentMethod === 'cash')
    .reduce((sum, sale) => sum + sale.total, 0);

  const cardSales = todaySales
    .filter(sale => sale.paymentMethod === 'card')
    .reduce((sum, sale) => sum + sale.total, 0);

  const ewalletSales = todaySales
    .filter(sale => sale.paymentMethod === 'credit')
    .reduce((sum, sale) => sum + sale.total, 0);

  const totalSales = cashSales + cardSales + ewalletSales;
  const cashlessBalance = cardSales + ewalletSales;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">إجمالي المبيعات</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-600">
            {formatPrice(totalSales)}
          </div>
          <p className="text-xs text-muted-foreground">
            اليوم
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">مبيعات نقدية</CardTitle>
          <DollarSign className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">
            {formatPrice(cashSales)}
          </div>
          <p className="text-xs text-muted-foreground">
            نقداً
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">مبيعات البطاقات</CardTitle>
          <CreditCard className="h-4 w-4 text-purple-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-purple-600">
            {formatPrice(cardSales)}
          </div>
          <p className="text-xs text-muted-foreground">
            بطاقات ائتمان
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">المحافظ الإلكترونية</CardTitle>
          <Smartphone className="h-4 w-4 text-orange-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-orange-600">
            {formatPrice(ewalletSales)}
          </div>
          <p className="text-xs text-muted-foreground">
            محافظ إلكترونية
          </p>
        </CardContent>
      </Card>

      <Card className="md:col-span-4">
        <CardHeader>
          <CardTitle className="text-lg">الرصيد غير النقدي (بطاقات + محافظ إلكترونية)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            <div className="text-3xl font-bold text-indigo-600">
              {formatPrice(cashlessBalance)}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              المبلغ المتاح في الحسابات الإلكترونية
            </p>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="text-center">
                <div className="text-lg font-semibold text-purple-600">
                  {formatPrice(cardSales)}
                </div>
                <p className="text-xs text-muted-foreground">البطاقات</p>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-orange-600">
                  {formatPrice(ewalletSales)}
                </div>
                <p className="text-xs text-muted-foreground">المحافظ الإلكترونية</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default POSSalesBalance;
