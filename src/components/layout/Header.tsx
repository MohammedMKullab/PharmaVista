
import React from "react";
import { Moon, Sun, Menu, Globe, LogOut } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { useOfflineStore } from "@/stores/offlineStore";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import NotificationDropdown from "./NotificationDropdown";

type HeaderProps = {
  setIsMobileOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

const Header: React.FC<HeaderProps> = ({ setIsMobileOpen }) => {
  const { theme, toggleTheme, language, setLanguage } = useTheme();
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { isOnline, offlineMode } = useOfflineStore();

  // Check if authentication operations are disabled
  const isAuthDisabled = !isOnline || offlineMode;

  // Get user initials for avatar fallback
  // const getInitials = (name: string) => {
  //   return name
  //     .split(" ")
  //     .map((n) => n[0])
  //     .join("")
  //     .toUpperCase();
  // };

  const handleLogout = async () => {
    if (isAuthDisabled) {
      return;
    }
    await logout();
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-background px-4 md:px-6">
      <div className="flex items-center">
        <Button
          variant="ghost"
          size="icon"
          className="me-2 md:hidden"
          onClick={() => setIsMobileOpen(true)}
        >
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle menu</span>
        </Button>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        {/* Notifications Dropdown */}
        <NotificationDropdown />

        {/* Language Switcher */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <Globe className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setLanguage("en")}>
              {t("lang.english")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage("ar")}>
              {t("lang.arabic")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Theme Toggle */}
        <Button variant="ghost" size="icon" onClick={toggleTheme}>
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 h-auto p-2">
              <Avatar className="h-9 w-9 border">
                <AvatarImage src={user?.avatar} alt={user?.name} />
                {/* <AvatarFallback>{user ? getInitials(user.name) : "?"}</AvatarFallback> */}
              </Avatar>
              <div className="hidden text-start md:block">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem 
              onClick={handleLogout}
              disabled={isAuthDisabled}
              className="text-red-600 focus:text-red-600"
            >
              <LogOut className="mr-2 h-4 w-4" />
              {isAuthDisabled ? "تسجيل الخروج غير متاح" : "تسجيل الخروج"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default Header;
