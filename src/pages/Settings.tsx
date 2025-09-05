import React, { useState } from "react";
import { useTranslation } from 'react-i18next';
import PageHeader from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/button";
import GeneralSettings from "@/components/settings/GeneralSettings";
import TaxSettings from "@/components/settings/TaxSettings";
import BackupSettings from "@/components/settings/BackupSettings";

const Settings: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("general");

  return (
    <div className="animate-fadeIn space-y-6">
      <PageHeader 
        title={t("settings.title")} 
        subtitle={t("settings.subtitle")}
      />
      
      {/* Settings tabs */}
      <div className="flex flex-wrap gap-2 border-b">
        <Button 
          variant={activeTab === "general" ? "default" : "ghost"} 
          onClick={() => setActiveTab("general")}
          className="rounded-none rounded-t-lg"
        >
          {t("settings.general")}
        </Button>
        
        <Button 
          variant={activeTab === "taxes" ? "default" : "ghost"} 
          onClick={() => setActiveTab("taxes")}
          className="rounded-none rounded-t-lg"
        >
          {t("settings.taxes")}
        </Button>
        
        <Button 
          variant={activeTab === "backup" ? "default" : "ghost"} 
          onClick={() => setActiveTab("backup")}
          className="rounded-none rounded-t-lg"
        >
          {t("settings.backup")}
        </Button>
      </div>
      
      {/* Tab content */}
      <div className="space-y-6">
        {activeTab === "general" && <GeneralSettings />}
        {activeTab === "taxes" && <TaxSettings />}
        {activeTab === "backup" && <BackupSettings />}
      </div>
    </div>
  );
};

export default Settings;
