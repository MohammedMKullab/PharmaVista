
import React from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import { ShieldAlert, ShieldCheck, Shield, ShieldQuestion } from "lucide-react";
import { User } from "./UserDialog";

interface RoleBadgeProps {
  role: User["role"];
}

const RoleBadge: React.FC<RoleBadgeProps> = ({ role }) => {
  const { t } = useTranslation();

  // Get role icon based on role
  const getRoleIcon = (role: User["role"]) => {
    switch (role) {
      case "admin":
        return <ShieldAlert className="h-4 w-4 text-red-500" />;
      case "manager":
        return <ShieldCheck className="h-4 w-4 text-blue-500" />;
      case "cashier":
        return <Shield className="h-4 w-4 text-green-500" />;
      case "inventory":
        return <ShieldQuestion className="h-4 w-4 text-amber-500" />;
      default:
        return <Shield className="h-4 w-4" />;
    }
  };

  return (
    <div className="flex items-center gap-1">
      {getRoleIcon(role)}
      <span className="capitalize">{t(`users.${role}`)}</span>
    </div>
  );
};

export default RoleBadge;
