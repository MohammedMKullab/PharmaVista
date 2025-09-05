import React, { useState } from "react";
import { useTranslation } from 'react-i18next';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Trash2, Plus } from "lucide-react";
import { useOfflineData } from "@/hooks/useOfflineData";
import { useToast } from "@/hooks/use-toast";

interface TaxConfiguration {
  id?: number;
  name: string;
  rate: number;
  isDefault: boolean;
  createdAt: string;
}

const TaxSettings: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  
  // Tax configurations
  const { data: taxConfigurations, addOrUpdate: saveTaxConfig, remove: deleteTaxConfig } = useOfflineData<TaxConfiguration>(
    "taxConfigurations",
    "/api/tax-configurations"
  );

  const [newTaxConfig, setNewTaxConfig] = useState({ name: "", rate: 0 });
  const [isAddingTax, setIsAddingTax] = useState(false);

  // Save new tax configuration
  const handleSaveTaxConfig = async () => {
    if (!newTaxConfig.name.trim() || newTaxConfig.rate < 0) return;

    try {
      await saveTaxConfig({
        ...newTaxConfig,
        isDefault: taxConfigurations.length === 0, // First one is default
        createdAt: new Date().toISOString(),
      });
      setNewTaxConfig({ name: "", rate: 0 });
      setIsAddingTax(false);
      toast({
        title: "Success",
        description: "Tax configuration saved successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save tax configuration",
        variant: "destructive",
      });
    }
  };

  // Set default tax configuration
  const setDefaultTax = async (id: number) => {
    try {
      // Update all configs to not be default
      for (const config of taxConfigurations) {
        if (config.id) {
          await saveTaxConfig({
            ...config,
            isDefault: config.id === id,
          });
        }
      }
      toast({
        title: "Success",
        description: "Default tax configuration updated",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update default tax configuration",
        variant: "destructive",
      });
    }
  };

  // Delete tax configuration
  const handleDeleteTaxConfig = async (id: number) => {
    try {
      await deleteTaxConfig(id);
      toast({
        title: "Success",
        description: "Tax configuration deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete tax configuration",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{t("settings.taxes")}</CardTitle>
            <CardDescription>
              Configure tax rates and currency settings
            </CardDescription>
          </div>
          <Button onClick={() => setIsAddingTax(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Tax Rate
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Add New Tax Rate */}
          {isAddingTax && (
            <Card className="border-dashed">
              <CardHeader>
                <CardTitle className="text-lg">Add New Tax Rate</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label>Tax Name</Label>
                  <Input
                    placeholder="e.g., VAT, Sales Tax"
                    value={newTaxConfig.name}
                    onChange={(e) => setNewTaxConfig({ ...newTaxConfig, name: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Tax Rate (%)</Label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={newTaxConfig.rate}
                    onChange={(e) => setNewTaxConfig({ ...newTaxConfig, rate: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSaveTaxConfig}>Save</Button>
                  <Button variant="outline" onClick={() => setIsAddingTax(false)}>Cancel</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Existing Tax Rates */}
          <div className="space-y-4">
            <h3 className="font-medium">Configured Tax Rates</h3>
            {taxConfigurations.length === 0 ? (
              <p className="text-muted-foreground">No tax rates configured yet.</p>
            ) : (
              <div className="grid gap-4">
                {taxConfigurations.map((config) => (
                  <Card key={config.id} className={config.isDefault ? "border-green-500 bg-green-50" : ""}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{config.name}</h4>
                            {config.isDefault && (
                              <span className="bg-green-500 text-white text-xs px-2 py-1 rounded">Default</span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{config.rate}%</p>
                        </div>
                        <div className="flex gap-2">
                          {!config.isDefault && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => config.id && setDefaultTax(config.id)}
                            >
                              Set Default
                            </Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => config.id && handleDeleteTaxConfig(config.id)}
                            disabled={config.isDefault}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TaxSettings; 