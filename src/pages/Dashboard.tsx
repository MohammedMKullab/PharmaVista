import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useOfflineData } from "@/hooks/useOfflineData";
import { useVisibilityAware, usePreventRefetch } from "@/hooks/useVisibilityAware";
import {
  TrendingUp,
  Package,
  Users,
  DollarSign,
  Plus,
  ShoppingCart,
  AlertTriangle,
  Calendar,
  ArrowRight,
} from "lucide-react";
import { Product, Supplier, Customer, Payment } from "@/db/db";
import SuperAdminDashboard from "./SuperAdminDashboard";

const Dashboard: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { formatPrice } = useCurrency();

  // Use visibility awareness to prevent unnecessary refetches
  useVisibilityAware();

  // Fetch data with offline support
  const {
    data: products,
    loading: loadingProducts
  } = useOfflineData<Product>("products", "/api/products");

  const {
    data: suppliers,
    loading: loadingSuppliers
  } = useOfflineData<Supplier>("suppliers", "/api/suppliers");

  const {
    data: customers,
    loading: loadingCustomers
  } = useOfflineData<Customer>("customers", "/api/customers");

  const {
    data: payments,
    loading: loadingPayments
  } = useOfflineData<Payment>("payments", "/api/payments");

  // Use prevent refetch hook for each data type
  const { shouldRefetch: shouldRefetchProducts } = usePreventRefetch(products, 60000);
  const { shouldRefetch: shouldRefetchSuppliers } = usePreventRefetch(suppliers, 60000);
  const { shouldRefetch: shouldRefetchCustomers } = usePreventRefetch(customers, 60000);
  const { shouldRefetch: shouldRefetchPayments } = usePreventRefetch(payments, 60000);

  // Calculate dashboard statistics
  const [dashboardStats, setDashboardStats] = useState({
    todaySales: 0,
    lowStock: 0,
    totalDebt: 0,
    recentSales: [],
    expiringSoon: [],
  });

  useEffect(() => {
    if (!loadingProducts && !loadingSuppliers && !loadingCustomers && !loadingPayments) {
      // Calculate today's sales from payments
      const today = new Date().toISOString().split('T')[0];
      const todaySales = payments
        .filter(payment => payment.date.startsWith(today) && payment.type === "incoming")
        .reduce((sum, payment) => sum + payment.amount, 0);

      // Count products with low stock (less than 10 units)
      const lowStock = products.filter(product => product.stock < 10).length;

      // Calculate total customer debt
      const totalDebt = customers.reduce((sum, customer) => sum + customer.debt, 0);

      // Get recent sales (would ideally come from sales table, but using payments as example)
      const recentSales = payments
        .filter(payment => payment.type === "incoming" && payment.relatedTo === "sale")
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 3);

      // Get products expiring soon (within 30 days)
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

      const expiringSoon = products
        .filter(product => product.expiry && new Date(product.expiry) < thirtyDaysFromNow)
        .sort((a, b) => new Date(a.expiry || "").getTime() - new Date(b.expiry || "").getTime())
        .slice(0, 3);

      setDashboardStats({
        todaySales,
        lowStock,
        totalDebt,
        recentSales,
        expiringSoon,
      });
    }
  }, [products, suppliers, customers, payments, loadingProducts, loadingSuppliers, loadingCustomers, loadingPayments]);

  // Navigation functions
  const handleNewSale = () => navigate("/pos");
  const handleAddProduct = () => navigate("/products?action=new");
  const handleNewPurchase = () => navigate("/purchases?action=new");

  if (loadingProducts || loadingSuppliers || loadingCustomers || loadingPayments) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {t("dashboard.welcome")}, {user?.name || t("common.user")}!
          </h1>
          <p className="text-muted-foreground">
            {t("dashboard.subtitle")}
          </p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={handleNewSale} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            {t("dashboard.newSale")}
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("dashboard.todaySales")}
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPrice(dashboardStats.todaySales)}</div>
            <p className="text-xs text-muted-foreground">
              {t("dashboard.todaySalesDesc")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("dashboard.lowStock")}
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardStats.lowStock}</div>
            <p className="text-xs text-muted-foreground">
              {t("dashboard.lowStockDesc")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("dashboard.totalDebt")}
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPrice(dashboardStats.totalDebt)}</div>
            <p className="text-xs text-muted-foreground">
              {t("dashboard.totalDebtDesc")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("dashboard.totalProducts")}
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{products.length}</div>
            <p className="text-xs text-muted-foreground">
              {t("dashboard.totalProductsDesc")}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={handleNewSale}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-x-4">
              <div className="flex">
                <div className="p-2 bg-primary/10 rounded-lg me-5">
                  <ShoppingCart className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{t("dashboard.newSale")}</h3>
                  <p className="text-sm text-muted-foreground">{t("dashboard.newSaleDesc")}</p>
                </div>
              </div>
              <ArrowRight className="rtl:rotate-180 h-4 w-4 text-muted-foreground ml-auto" />
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={handleAddProduct}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-x-4">
              <div className="flex">
                <div className="p-2 bg-primary/10 rounded-lg me-5">
                  <Package className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{t("dashboard.addProduct")}</h3>
                  <p className="text-sm text-muted-foreground">{t("dashboard.addProductDesc")}</p>
                </div>
              </div>

              <ArrowRight className="rtl:rotate-180 h-4 w-4 text-muted-foreground ml-auto" />
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={handleNewPurchase}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-x-4">
              <div className="flex">
                <div className="p-2 bg-primary/10 rounded-lg me-5">
                  <DollarSign className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{t("dashboard.newPurchase")}</h3>
                  <p className="text-sm text-muted-foreground">{t("dashboard.newPurchaseDesc")}</p>
                </div>
              </div>
              <ArrowRight className="rtl:rotate-180 h-4 w-4 text-muted-foreground ml-auto" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity & Alerts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("dashboard.recentSales")}</CardTitle>
          </CardHeader>
          <CardContent>
            {dashboardStats.recentSales.length > 0 ? (
              <div className="space-y-3">
                {dashboardStats.recentSales.map((payment, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{t("dashboard.sale")} #{payment.id}</p>
                      <p className="text-sm text-muted-foreground">{payment.date}</p>
                    </div>
                    <Badge variant="secondary">{formatPrice(payment.amount)}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">{t("dashboard.noRecentSales")}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("dashboard.expiringSoon")}</CardTitle>
          </CardHeader>
          <CardContent>
            {dashboardStats.expiringSoon.length > 0 ? (
              <div className="space-y-3">
                {dashboardStats.expiringSoon.map((product, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {t("dashboard.expiresOn")} {product.expiry}
                      </p>
                    </div>
                    <Badge variant="destructive">{t("dashboard.expiring")}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">{t("dashboard.noExpiringProducts")}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;

