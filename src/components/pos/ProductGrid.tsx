import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { Product } from "@/db/db";
import { CartItem } from "./POSTypes";
import { useCurrency } from "@/contexts/CurrencyContext";

interface ProductGridProps {
  filteredProducts: Product[];
  addToCart: (
    product: Product,
    quantityType?: "cans" | "strips" | "pills"
  ) => void;
}

const ProductGrid: React.FC<ProductGridProps> = ({
  filteredProducts,
  addToCart,
}) => {
  const { formatPrice } = useCurrency();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {filteredProducts.map((product) => (
        <Card
          key={product.id}
          className="max-h-min cursor-pointer hover:shadow-xl transition-all duration-200 transform hover:scale-105 border-0 bg-white dark:bg-gray-800"
        >
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-medium truncate">
              {product.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2 pt-0">
            <div className="flex justify-between items-center mb-2">
              <div>
                <p className="text-lg font-bold text-green-600">
                  {formatPrice(product.price)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Stock: {product.stock}
                </p>
                {/* {(product.stripsNumber || product.pillsNumber) && (
                  <p className="text-xs text-blue-600">
                    {product.stripsNumber && `${product.stripsNumber} strips`}
                    {product.stripsNumber && product.pillsNumber && " • "}
                    {product.pillsNumber &&
                      `${product.pillsNumber} pills/strip`}
                  </p>
                )} */}
              </div>
            </div>

            <div className="flex gap-x-2  mb-2">
              {/* {product.cansNumber && (
                <Button 
                  size="sm" 
                  variant="outline"
                  className="text-xs p-1"
                  onClick={() => addToCart(product, 'cans')}
                >
                  + Can
                </Button>
              )} */}
              {product.stripsNumber && (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs h-8 w-14 "
                  onClick={() => addToCart(product, "strips")}
                >
                  + Strip
                </Button>
              )}
              {product.pillsNumber && (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs h-8 w-14"
                  onClick={() => addToCart(product, "pills")}
                >
                  + Pill
                </Button>
              )}
            </div>

            <Button
              size="sm"
              className="w-full rounded-full"
              onClick={() => addToCart(product, "cans")}
            >
              <Plus className="h-4 w-4 mr-1" />
              Add
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ProductGrid;
