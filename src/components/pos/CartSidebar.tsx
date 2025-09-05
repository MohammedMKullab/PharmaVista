
import React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingCart, Trash, Plus, Minus } from "lucide-react";
import { CartItem } from "./POSTypes";
import { useCurrency } from "@/contexts/CurrencyContext";

interface CartSidebarProps {
  cart: CartItem[];
  paymentMethod: string;
  subtotal: number;
  tax: number;
  total: number;
  taxRate: number;
  updateQuantity: (id: number, quantityType: 'cans' | 'strips' | 'pills', change: number) => void;
  removeFromCart: (id: number, quantityType: 'cans' | 'strips' | 'pills') => void;
  setPaymentMethod: (method: string) => void;
  handleCheckout: () => void;
}

const CartSidebar: React.FC<CartSidebarProps> = ({
  cart,
  paymentMethod,
  subtotal,
  tax,
  total,
  taxRate,
  updateQuantity,
  removeFromCart,
  setPaymentMethod,
  handleCheckout,
}) => {
  const { t } = useTranslation();
  const { formatPrice } = useCurrency();

  return (
    <Card className="h-fit shadow-xl border-0">
      <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{t("pos.checkout")}</CardTitle>
            <CardDescription className="text-blue-100">
              {cart.length} items
            </CardDescription>
          </div>
          <ShoppingCart className="h-6 w-6" />
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-[500px] overflow-auto">
          {cart.length > 0 ? (
            <div className="divide-y">
              {cart.map((item, index) => (
                <div
                  key={`${item.id}-${item.quantityType}-${index}`}
                  className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1 pr-2">
                      <p className="font-medium text-sm truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatPrice(item.price)} per {item.quantityType}
                      </p>
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {item.quantityType}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive p-1"
                      onClick={() => removeFromCart(item.id, item.quantityType)}
                    >
                      <Trash className="h-3 w-3" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 w-8 rounded-full p-0"
                        onClick={() => updateQuantity(item.id, item.quantityType, -1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center font-medium">
                        {item.quantity}
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 w-8 rounded-full p-0"
                        onClick={() => updateQuantity(item.id, item.quantityType, 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <span className="font-bold text-green-600">
                      {formatPrice(item.total)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-muted-foreground">
              <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Cart is empty</p>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col p-6 bg-gray-50 dark:bg-gray-800 rounded-b-lg">
        <div className="w-full space-y-3">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>{t("pos.subtotal")}</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>{t("pos.tax")} ({(taxRate * 100).toFixed(1)}%)</span>
              <span>{formatPrice(tax)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg border-t pt-2">
              <span>{t("pos.total")}</span>
              <span className="text-green-600">{formatPrice(total)}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Button
              variant={paymentMethod === "cash" ? "default" : "outline"}
              onClick={() => setPaymentMethod("cash")}
              className="text-xs"
            >
              {t("pos.cash")}
            </Button>
            <Button
              variant={paymentMethod === "card" ? "default" : "outline"}
              onClick={() => setPaymentMethod("card")}
              className="text-xs"
            >
              {t("pos.card")}
            </Button>
            <Button
              variant={paymentMethod === "credit" ? "default" : "outline"}
              onClick={() => setPaymentMethod("credit")}
              className="text-xs"
            >
              {t("pos.credit")}
            </Button>
          </div>

          <Button
            className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600"
            disabled={cart.length === 0}
            onClick={handleCheckout}
          >
            {t("pos.checkout")}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

export default CartSidebar;
