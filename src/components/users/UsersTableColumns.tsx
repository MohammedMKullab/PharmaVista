
import React from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import UserAvatar from "./UserAvatar";
import RoleBadge from "./RoleBadge";
import StatusBadge from "./StatusBadge";
import UserActions from "./UserActions";
import { User } from "./UserDialog";

interface GetColumnsProps {
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}

export const getUsersTableColumns = ({ onEdit, onDelete }: GetColumnsProps) => {
  const { t } = useTranslation();

  return [
    { 
      key: "avatar", 
      label: "", 
      render: (user: User) => (
        <UserAvatar 
          src={user.avatar} 
          name={user.name} 
          size="sm" 
        />
      )
    },
    { key: "name", label: t("users.name") },
    { key: "email", label: t("users.email") },
    { 
      key: "role", 
      label: t("users.role"),
      render: (user: User) => <RoleBadge role={user.role} />
    },
    { 
      key: "status", 
      label: t("users.status"),
      render: (user: User) => <StatusBadge status={user.status} />
    },
    { 
      key: "lastLogin", 
      label: t("users.lastLogin"),
      render: (user: User) => user.lastLogin ? new Date(user.lastLogin).toLocaleString() : "-"
    },
    { 
      key: "actions", 
      label: t("common.actions"),
      render: (user: User) => (
        <UserActions 
          user={user} 
          onEdit={onEdit} 
          onDelete={onDelete} 
        />
      ),
    },
  ];
};
