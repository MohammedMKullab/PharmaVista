import React from "react";
import { useTranslation } from "react-i18next";

interface UserFiltersProps {
  statusFilter: string;
  setStatusFilter: (value: string) => void;
  roleFilter: string;
  setRoleFilter: (value: string) => void;
}

const UserFilters: React.FC<UserFiltersProps> = ({
  statusFilter,
  setStatusFilter,
  roleFilter,
  setRoleFilter,
}) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      {/* <div className="w-full sm:w-64">
        <label className="text-sm font-medium mb-1 block">
          {t("users.filterRole")}
        </label>
        <select
          className="w-full rounded-md border border-input bg-background px-3 py-2"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="all">{t("users.all")}</option>
          <option value="admin">{t("users.admin")}</option>
          <option value="manager">{t("users.manager")}</option>
          <option value="cashier">{t("users.cashier")}</option>
        </select>
      </div> */}

      <div className="w-full sm:w-64">
        <label className="text-sm font-medium mb-1 block">
          {t("users.filterStatus")}
        </label>
        <select
          className="w-full rounded-md border border-input bg-background px-3 py-2"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">{t("users.all")} </option>
          <option value="active">{t("users.active")}</option>
          <option value="inactive">{t("users.inactive")}</option>
        </select>
      </div>
    </div>
  );
};

export default UserFilters;
