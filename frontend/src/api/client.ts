import type { Product, Warehouse, StockLog } from '../types';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error((data as { error?: string }).error ?? 'Request failed');
  return data as T;
}

export const api = {
  getProducts: () => request<Product[]>('/api/products'),
  createProduct: (body: { name: string; sku: string }) =>
    request<Product>('/api/products', { method: 'POST', body: JSON.stringify(body) }),

  getWarehouses: () => request<Warehouse[]>('/api/warehouses'),
  createWarehouse: (body: { name: string; location?: string }) =>
    request<Warehouse>('/api/warehouses', { method: 'POST', body: JSON.stringify(body) }),

  addStock: (body: { productId: number; warehouseId: number; quantity: number }) =>
    request('/api/inventory/add', { method: 'POST', body: JSON.stringify(body) }),

  removeStock: (body: { productId: number; warehouseId: number; quantity: number }) =>
    request('/api/inventory/remove', { method: 'POST', body: JSON.stringify(body) }),

  transferStock: (body: {
    productId: number;
    fromWarehouseId: number;
    toWarehouseId: number;
    quantity: number;
  }) => request('/api/inventory/transfer', { method: 'POST', body: JSON.stringify(body) }),

  getLogs: () => request<StockLog[]>('/api/logs'),
};
