import LoadingScreen from "@/components/ui/LoadingScreen";
import { UserRole } from "@/types/auth";
import React, { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import Login from "./Login";
import { useAuth } from "@/contexts/AuthContext";
import Analytics from "./Analytics";
import CashierShifts from "./CashierShifts";
import Customers from "./Customers";
import Dashboard from "./Dashboard";
import EffectiveMaterials from "./EffectiveMaterials";
import Expenses from "./Expenses";
import Inventory from "./Inventory";
import NotFound from "./NotFound";
import Payments from "./Payments";
import PharmaceuticalForms from "./PharmaceuticalForms";
import PharmacyProfile from "./PharmacyProfile";
import POS from "./POS";
import ProductCategories from "./ProductCategories";
import Products from "./Products";
import Purchases from "./Purchases";
import Reports from "./Reports";
import SuperAdminDashboard from "./SuperAdminDashboard";
import SuperAdminSetup from "./SuperAdminSetup";
import Suppliers from "./Suppliers";
import Layout from "@/components/layout/Layout";
import Users from "./Users";
import Settings from "./Settings";

export default function Routers() {
  const { user, session, hasSuperAdmin, isLoading } = useAuth();

  // useEffect(() => {
  //   if (!user) {
  //     initializeAuth();
  //   }
  // }, [user]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (hasSuperAdmin === false) {
    return <SuperAdminSetup />;
  }
  if (!user) {
    return <Login />;
  }
  // if (user?.role === UserRole.SUPER_ADMIN) {
  //   return <SuperAdminDashboard />;
  // }
  // return <div>{JSON.stringify(user)}</div>;
  return (
    <Routes>
      {/* <Route path="/login" element={<Login />} /> */}
      <Route path="/" element={<Layout />}>
        {user?.role === UserRole.SUPER_ADMIN ? (
          <Route index element={<SuperAdminDashboard />} />
        ) : (
          <>
            <Route index element={<Dashboard />} />
            <Route path="pharmacy-profile" element={<PharmacyProfile />} />
            {/* All authenticated routes are nested here */}
            <Route path="suppliers" element={<Suppliers />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="customers" element={<Customers />} />
            <Route path="pos" element={<POS />} />
            <Route path="cashier-shifts" element={<CashierShifts />} />
            <Route path="purchases" element={<Purchases />} />
            <Route path="products" element={<Products />} />
            <Route
              path="pharmaceutical_forms"
              element={<PharmaceuticalForms />}
            />
            <Route
              path="effective_materials"
              element={<EffectiveMaterials />}
            />
            <Route path="product_categories" element={<ProductCategories />} />
            <Route path="expenses" element={<Expenses />} />
            <Route path="payments" element={<Payments />} />
            <Route path="reports" element={<Reports />} />
            <Route path="inventory" element={<Inventory />} />
            {user?.role === UserRole.PHARMACY_MANAGER && (
              <>
                <Route path="users" element={<Users />} />
              </>
            )}
            <Route path="settings" element={<Settings />} />

          </>
        )}
        {/* <Route path="super-admin" element={<SuperAdminDashboard />} /> */}
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
