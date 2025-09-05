
import React, { createContext, useContext, useState, useEffect } from "react";

interface CurrencyContextType {
  currency: string;
  currencySymbol: string;
  setCurrency: (currency: string) => void;
  formatPrice: (amount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

const currencyConfig = {
  ILS: { symbol: "₪", name: "شيكل" }, //Shekel
  USD: { symbol: "$", name: "US Dollar" },
  EUR: { symbol: "€", name: "Euro" },
  GBP: { symbol: "£", name: "British Pound" },
  EGP: { symbol: "ج.م", name: "Egyptian Pound" },
  SAR: { symbol: "ر.س", name: "Saudi Riyal" },
  AED: { symbol: "د.إ", name: "UAE Dirham" },
};

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<string>("EGP");

  useEffect(() => {
    const savedCurrency = localStorage.getItem("currency");
    if (savedCurrency && currencyConfig[savedCurrency as keyof typeof currencyConfig]) {
      setCurrencyState(savedCurrency);
    }
  }, []);

  const setCurrency = (newCurrency: string) => {
    setCurrencyState(newCurrency);
    localStorage.setItem("currency", newCurrency);
  };

  const currencySymbol = currencyConfig[currency as keyof typeof currencyConfig]?.symbol || "ج.م";

  const formatPrice = (amount: number): string => {
    return `${amount.toFixed(2)} ${currencySymbol}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, currencySymbol, setCurrency, formatPrice }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
};

export { currencyConfig };
