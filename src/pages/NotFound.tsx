
import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";

const NotFound: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <div className="flex h-screen flex-col items-center justify-center bg-background">
      <h1 className="text-9xl font-extrabold text-primary">404</h1>
      <p className="mb-6 mt-4 text-lg text-muted-foreground">{t("common.pageNotFound")}</p>
      <Button onClick={() => navigate("/")}>{t("common.returnToDashboard")}</Button>
    </div>
  );
};

export default NotFound;
