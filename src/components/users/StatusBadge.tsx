
import React from "react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { User } from "./UserDialog";

interface StatusBadgeProps {
  status: User["status"];
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const { t } = useTranslation();

  return (
    <Badge 
      variant={status === "active" ? "outline" : "secondary"} 
      className={status === "active" ? "bg-green-50 text-green-700 hover:bg-green-50 hover:text-green-800" : ""}
    >
      {t(`users.${status}`)}
    </Badge>
  );
};

export default StatusBadge;
