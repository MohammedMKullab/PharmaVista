
import { useState, useEffect } from "react";
import { useOfflineData } from "@/hooks/useOfflineData";
import { Product, Customer, TaxConfiguration } from "@/db/db";
import { SaleTab } from "./POSTypes";

export const usePOSData = () => {
  const { data: products, loading: loadingProducts } = useOfflineData<Product>(
    "products",
    "/api/products"
  );

  const { data: customers, loading: loadingCustomers } = useOfflineData<Customer>(
    "customers",
    "/api/customers"
  );

  const { data: taxConfigurations } = useOfflineData<TaxConfiguration>(
    "taxConfigurations",
    "/api/tax-configurations"
  );

  const defaultTaxConfig = (taxConfigurations as TaxConfiguration[]).find(config => config.isDefault);
  const taxRate = defaultTaxConfig ? defaultTaxConfig.rate / 100 : 0.1;

  return {
    products,
    customers,
    taxConfigurations,
    taxRate,
    loading: loadingProducts || loadingCustomers
  };
};

export const useSaleTabs = () => {
  const loadSavedTabs = (): SaleTab[] => {
    try {
      const saved = localStorage.getItem("pos-tabs");
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (error) {
      console.error("Error loading saved tabs:", error);
    }
    return [
      {
        id: "1",
        customer: "",
        cart: [],
        paymentMethod: "cash",
        searchTerm: "",
      },
    ];
  };

  const loadActiveSaleId = (): string => {
    try {
      const saved = localStorage.getItem("pos-active-tab");
      if (saved) {
        return saved;
      }
    } catch (error) {
      console.error("Error loading active tab:", error);
    }
    return "1";
  };

  const [activeSaleId, setActiveSaleId] = useState<string>(loadActiveSaleId());
  const [saleTabs, setSaleTabs] = useState<SaleTab[]>(loadSavedTabs());

  useEffect(() => {
    localStorage.setItem("pos-tabs", JSON.stringify(saleTabs));
  }, [saleTabs]);

  useEffect(() => {
    localStorage.setItem("pos-active-tab", activeSaleId);
  }, [activeSaleId]);

  const activeSale = saleTabs.find((sale) => sale.id === activeSaleId) || saleTabs[0];

  const addSaleTab = () => {
    const newSaleId = (Number(saleTabs[saleTabs.length - 1].id) + 1 || 1).toString();
    setSaleTabs([
      ...saleTabs,
      {
        id: newSaleId,
        customer: "",
        cart: [],
        paymentMethod: "cash",
        searchTerm: "",
      },
    ]);
    setActiveSaleId(newSaleId);
  };

  const removeSaleTab = (tabId: string) => {
    if (saleTabs.length <= 1) {
      return;
    }
    const newTabs = saleTabs.filter((tab) => tab.id !== tabId);
    setSaleTabs(newTabs);

    if (tabId === activeSaleId) {
      setActiveSaleId(newTabs[0].id);
    }
  };

  const saveSaleTab = (tabId: string) => {
    const tabToSave = saleTabs.find(tab => tab.id === tabId);
    if (tabToSave) {
      const savedDrafts = JSON.parse(localStorage.getItem("pos-saved-drafts") || "[]");
      const draftIndex = savedDrafts.findIndex((draft: any) => draft.id === tabId);
      
      const savedDraft = {
        ...tabToSave,
        savedAt: new Date().toISOString(),
        name: `Sale Draft ${tabId}`,
      };

      if (draftIndex >= 0) {
        savedDrafts[draftIndex] = savedDraft;
      } else {
        savedDrafts.push(savedDraft);
      }

      localStorage.setItem("pos-saved-drafts", JSON.stringify(savedDrafts));
      console.log(`Sale tab ${tabId} saved as draft`);
    }
  };

  return {
    activeSaleId,
    setActiveSaleId,
    saleTabs,
    setSaleTabs,
    activeSale,
    addSaleTab,
    removeSaleTab,
    saveSaleTab
  };
};
