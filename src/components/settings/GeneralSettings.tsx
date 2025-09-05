import React, { useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { useCurrency, currencyConfig } from "@/contexts/CurrencyContext";
import { useTranslation } from 'react-i18next';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const GeneralSettings: React.FC = () => {
  const { language, theme, toggleTheme, setLanguage } = useTheme();
  const { currency, setCurrency } = useCurrency();
  const { t } = useTranslation();
  const { toast } = useToast();
  
  // Company information state
  const [companyName, setCompanyName] = useState("Modern Pharmacy");
  const [companyEmail, setCompanyEmail] = useState("info@modernpharmacy.com");
  const [companyPhone, setCompanyPhone] = useState("+20 123-456-7890");
  const [companyAddress, setCompanyAddress] = useState("123 Pharmacy St, Cairo, Egypt");

  // Save company settings
  const saveCompanySettings = () => {
    console.log({
      companyName,
      companyEmail,
      companyPhone,
      companyAddress,
    });
    toast({
      title: "Success",
      description: "Company settings saved successfully",
    });
  };

  return (
    <div className="space-y-6">
      {/* Company Settings Card */}
      <Card>
        <CardHeader>
          <CardTitle>{t("settings.company")}</CardTitle>
          <CardDescription>
            Update your company information
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="companyName">{t("settings.name")}</Label>
              <Input 
                id="companyName" 
                value={companyName} 
                onChange={(e) => setCompanyName(e.target.value)} 
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="companyEmail">{t("settings.email")}</Label>
              <Input 
                id="companyEmail" 
                type="email" 
                value={companyEmail} 
                onChange={(e) => setCompanyEmail(e.target.value)} 
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="companyPhone">{t("customers.phone")}</Label>
              <Input 
                id="companyPhone" 
                value={companyPhone} 
                onChange={(e) => setCompanyPhone(e.target.value)} 
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="companyAddress">{t("customers.address")}</Label>
              <Input 
                id="companyAddress" 
                value={companyAddress} 
                onChange={(e) => setCompanyAddress(e.target.value)} 
              />
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={saveCompanySettings}>{t("common.save")}</Button>
        </CardFooter>
      </Card>

      {/* Currency Configuration Card */}
      <Card>
        <CardHeader>
          <CardTitle>العملة والعرض</CardTitle>
          <CardDescription>
            اختر العملة المستخدمة في النظام
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="currency">العملة</Label>
            <Select value={currency} onValueChange={setCurrency}>
              <SelectTrigger id="currency">
                <SelectValue placeholder="اختر العملة" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(currencyConfig).map(([code, config]) => (
                  <SelectItem key={code} value={code}>
                    {config.symbol} - {config.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
      
      {/* Language Settings Card */}
      <Card>
        <CardHeader>
          <CardTitle>{t("settings.language")}</CardTitle>
          <CardDescription>
            Choose your preferred language
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <Button 
              variant={language === "en" ? "default" : "outline"} 
              onClick={() => setLanguage("en")}
            >
              English
            </Button>
            <Button 
              variant={language === "ar" ? "default" : "outline"} 
              onClick={() => setLanguage("ar")}
            >
              العربية
            </Button>
          </div>
        </CardContent>
      </Card>
      
      {/* Theme Settings Card */}
      <Card>
        <CardHeader>
          <CardTitle>{t("settings.theme")}</CardTitle>
          <CardDescription>
            Choose your preferred theme
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <Button 
              variant={theme === "light" ? "default" : "outline"} 
              onClick={toggleTheme}
            >
              {t("common.light")}
            </Button>
            <Button 
              variant={theme === "dark" ? "default" : "outline"} 
              onClick={toggleTheme}
            >
              {t("common.dark")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GeneralSettings; 