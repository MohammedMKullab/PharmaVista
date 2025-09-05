import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Store,
  Users,
  Receipt,
  Package,
  FileText,
  DollarSign,
  PieChart,
  Settings,
  Database,
  LogOut,
  Menu,
  X,
  ShoppingCart,
  User,
  FormInput,
  Activity,
  Package2,
  Calculator,
  BarChart3,
} from "lucide-react";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SidebarProps = {
  isMobileOpen: boolean;
  setIsMobileOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

const Sidebar: React.FC<SidebarProps> = ({ isMobileOpen, setIsMobileOpen }) => {
  const { t } = useTranslation();
  const { user, logout } = useAuth();

  // Navigation items with role-based access control
  const navItems = [
    {
      path: "/",
      label: t("sidebar.dashboard"),
      icon: <LayoutDashboard className="h-5 w-5" />,
      roles: [
        UserRole.PHARMACY_MANAGER,
        UserRole.CASHIER,
        UserRole.SUPER_ADMIN,
      ],
    },
    {
      path: "/analytics",
      label: "التحليلات",
      icon: <BarChart3 className="h-5 w-5" />,
      roles: [UserRole.PHARMACY_MANAGER],
    },
    {
      path: "/suppliers",
      label: t("sidebar.suppliers"),
      icon: <Store className="h-5 w-5" />,
      roles: [UserRole.PHARMACY_MANAGER],
    },
    {
      path: "/customers",
      label: t("sidebar.customers"),
      icon: <Users className="h-5 w-5" />,
      roles: [UserRole.PHARMACY_MANAGER, UserRole.CASHIER],
    },
    {
      path: "/pos",
      label: t("sidebar.pos"),
      icon: <ShoppingCart className="h-5 w-5" />,
      roles: [UserRole.PHARMACY_MANAGER, UserRole.CASHIER],
    },
    {
      path: "/cashier-shifts",
      label: t("sidebar.cashierShifts"),
      icon: <Calculator className="h-5 w-5" />,
      roles: [UserRole.PHARMACY_MANAGER, UserRole.CASHIER],
    },
    {
      path: "/purchases",
      label: t("sidebar.purchases"),
      icon: <Receipt className="h-5 w-5" />,
      roles: [UserRole.PHARMACY_MANAGER],
    },
    {
      path: "/products",
      label: t("sidebar.products"),
      icon: <Package className="h-5 w-5" />,
      roles: [UserRole.PHARMACY_MANAGER, UserRole.CASHIER],
    },
    {
      path: "/product_categories",
      label: t("sidebar.product_categories"),
      icon: <Package2 className="h-5 w-5" />,
      roles: [UserRole.PHARMACY_MANAGER, UserRole.CASHIER],
    },
    {
      path: "/pharmaceutical_forms",
      label: t("sidebar.pharmaceutical_forms"),
      icon: <FormInput className="h-5 w-5" />,
      roles: [UserRole.PHARMACY_MANAGER, UserRole.CASHIER],
    },
    {
      path: "/effective_materials",
      label: t("sidebar.effective_materials"),
      icon: <Activity className="h-5 w-5" />,
      roles: [UserRole.PHARMACY_MANAGER, UserRole.CASHIER],
    },
    {
      path: "/expenses",
      label: t("sidebar.expenses"),
      icon: <FileText className="h-5 w-5" />,
      roles: [UserRole.PHARMACY_MANAGER],
    },
    {
      path: "/payments",
      label: t("sidebar.payments"),
      icon: <DollarSign className="h-5 w-5" />,
      roles: [UserRole.PHARMACY_MANAGER],
    },
    {
      path: "/reports",
      label: t("sidebar.reports"),
      icon: <PieChart className="h-5 w-5" />,
      roles: [UserRole.PHARMACY_MANAGER],
    },
    {
      path: "/inventory",
      label: t("sidebar.inventory"),
      icon: <Database className="h-5 w-5" />,
      roles: [UserRole.PHARMACY_MANAGER, UserRole.CASHIER],
    },
    {
      path: "/users",
      label: t("sidebar.users"),
      icon: <User className="h-5 w-5" />,
      roles: [UserRole.PHARMACY_MANAGER],
    },
    {
      path: "/settings",
      label: t("sidebar.settings"),
      icon: <Settings className="h-5 w-5" />,
      roles: [UserRole.PHARMACY_MANAGER],
    },
  ];

  // Filter items based on user role
  const filteredNavItems = navItems.filter(
    (item) => user && item.roles.includes(user.role)
  );

  const closeMobileMenu = () => {
    setIsMobileOpen(false);
  };

  // Sidebar container classes
  const sidebarClasses = cn(
    "fixed start-0 top-0 z-40 h-screen transition-all duration-300 bg-white dark:bg-gray-800 border-e",
    "flex flex-col md:w-64 md:translate-x-0",
    isMobileOpen
      ? "w-64 translate-x-0 "
      : "w-64 -translate-x-full rtl:translate-x-full",
    "rtl:md:-translate-x-0"
  );

  // Active link classes
  const activeClass = "bg-primary/10 text-primary";
  const inactiveClass =
    "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700";

  return (
    <>
      <aside className={sidebarClasses}>
        <div className="flex h-16 items-center justify-between border-b px-4">
          <h2 className="text-xl font-bold text-primary">PharmaVista</h2>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={closeMobileMenu}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto py-4">
          <nav className="space-y-1 px-2">
            {filteredNavItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  cn(
                    "flex items-center px-3 py-2 rounded-md transition-colors",
                    isActive ? activeClass : inactiveClass
                  )
                }
                onClick={closeMobileMenu}
              >
                {item.icon}
                <span className="ms-3">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto px-4 pb-4">
            <Button
              variant="ghost"
              className="w-full justify-start text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
              onClick={logout}
            >
              <LogOut className="h-5 w-5 me-3" />
              {t("sidebar.logout")}
            </Button>
          </div>
        </div>
      </aside>

      {/* Backdrop for mobile */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-gray-900/50 md:hidden"
          onClick={closeMobileMenu}
        />
      )}
    </>
  );
};

export default Sidebar;
