export interface Warehouse {
  id: number;
  name: string;
  location: string | null;
  createdAt: string;
}

export interface InventoryEntry {
  id: number;
  productId: number;
  warehouseId: number;
  quantity: number;
  warehouse: Warehouse;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  createdAt: string;
  inventory: InventoryEntry[];
}

export interface StockLog {
  id: number;
  operation: string;
  quantity: number;
  note: string | null;
  createdAt: string;
  inventory: {
    product: { name: string; sku: string };
    warehouse: { name: string };
  };
}

export type ModalType = 'add' | 'remove' | 'transfer';

export interface ModalState {
  type: ModalType;
  product: Product;
  warehouseId: number;
  currentQuantity: number;
}
