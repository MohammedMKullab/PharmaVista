
export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  quantityType: 'cans' | 'strips' | 'pills';
  total: number;
}

export interface SaleTab {
  id: string;
  customer: string;
  cart: CartItem[];
  paymentMethod: string;
  searchTerm: string;
}
