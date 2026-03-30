import { useEffect, useState, useCallback } from 'react';
import { api } from './api/client';
import type { Product, Warehouse, StockLog, ModalState } from './types';
import { ProductList } from './components/ProductList';
import { WarehousePanel } from './components/WarehousePanel';
import { StockModal } from './components/StockModal';
import { LogPanel } from './components/LogPanel';
import './App.css';

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [logs, setLogs] = useState<StockLog[]>([]);
  const [modal, setModal] = useState<ModalState | null>(null);
  const [globalError, setGlobalError] = useState('');

  const fetchAll = useCallback(async () => {
    try {
      const [p, w, l] = await Promise.all([api.getProducts(), api.getWarehouses(), api.getLogs()]);
      setProducts(p);
      setWarehouses(w);
      setLogs(l);
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Failed to load data.');
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  async function handleCreateProduct(name: string, sku: string) {
    await api.createProduct({ name, sku });
    await fetchAll();
  }

  async function handleCreateWarehouse(name: string, location: string) {
    await api.createWarehouse({ name, location: location || undefined });
    await fetchAll();
  }

  async function handleStockSubmit(quantity: number, toWarehouseId?: number) {
    if (!modal) return;
    const { type, product, warehouseId } = modal;

    if (type === 'add') {
      await api.addStock({ productId: product.id, warehouseId, quantity });
    } else if (type === 'remove') {
      await api.removeStock({ productId: product.id, warehouseId, quantity });
    } else if (type === 'transfer') {
      if (!toWarehouseId) throw new Error('No destination selected.');
      await api.transferStock({ productId: product.id, fromWarehouseId: warehouseId, toWarehouseId, quantity });
    }

    setModal(null);
    await fetchAll();
  }

  return (
    <>
      <header className="app-header">
        <h1>Inventory Management</h1>
      </header>

      <main className="app-body">
        {globalError && (
          <div className="global-error">
            {globalError}
            <button onClick={() => setGlobalError('')}>✕</button>
          </div>
        )}

        <div className="main-grid">
          <ProductList
            products={products}
            warehouses={warehouses}
            onStockAction={setModal}
            onCreateProduct={handleCreateProduct}
          />
          <WarehousePanel
            warehouses={warehouses}
            onCreateWarehouse={handleCreateWarehouse}
          />
        </div>

        <LogPanel logs={logs} />
      </main>

      {modal && (
        <StockModal
          {...modal}
          warehouses={warehouses}
          onSubmit={handleStockSubmit}
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
}
