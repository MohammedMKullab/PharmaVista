import React from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Plus, X, Save } from "lucide-react";
import { SaleTab } from "./POSTypes";

interface SaleTabsProps {
  activeSaleId: string;
  setActiveSaleId: (id: string) => void;
  saleTabs: SaleTab[];
  addSaleTab: () => void;
  removeSaleTab: (tabId: string) => void;
  saveSaleTab: (tabId: string) => void;
}

const SaleTabs: React.FC<SaleTabsProps> = ({
  activeSaleId,
  setActiveSaleId,
  saleTabs,
  addSaleTab,
  removeSaleTab,
  saveSaleTab,
}) => {
  return (
    <Tabs value={activeSaleId} onValueChange={setActiveSaleId} className="w-full">
      <div className="flex items-center justify-between mb-4 bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
        <div className="flex items-center gap-4 flex-1">
          <TabsList className="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 p-1 rounded-lg shadow-inner">
            {saleTabs.map((tab) => (
              <TabsTrigger 
                key={tab.id} 
                value={tab.id} 
                className="relative group data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:border data-[state=active]:border-gray-200 dark:data-[state=active]:bg-gray-600 dark:data-[state=active]:border-gray-500 rounded-md px-4 py-2 transition-all duration-200"
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium">Sale {tab.id}</span>
                  {tab.cart.length > 0 && (
                    <Badge variant="secondary" className="bg-blue-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                      {tab.cart.length}
                    </Badge>
                  )}
                  {saleTabs.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900 dark:hover:text-red-400 rounded-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeSaleTab(tab.id);
                      }}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </TabsTrigger>
            ))}
          </TabsList>
          
          <Button
            variant="outline"
            size="sm"
            onClick={addSaleTab}
            className="bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200 hover:border-blue-300 transition-colors duration-200"
          >
            <Plus className="h-4 w-4 mr-1" />
            New Sale
          </Button>
        </div>
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => saveSaleTab(activeSaleId)}
          className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200 hover:border-green-300 transition-colors duration-200"
        >
          <Save className="h-4 w-4 mr-1" />
          Save Draft
        </Button>
      </div>
    </Tabs>
  );
};

export default SaleTabs; 