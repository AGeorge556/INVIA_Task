import { useState } from 'react';
import type { Product, Warehouse, ModalState, ModalType } from '../types';

interface Props {
  products: Product[];
  warehouses: Warehouse[];
  onStockAction: (state: ModalState) => void;
  onCreateProduct: (name: string, sku: string) => Promise<void>;
}

export function ProductList({ products, warehouses, onStockAction, onCreateProduct }: Props) {
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function toggle(id: number) {
    setExpanded(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !sku.trim()) { setError('Name and SKU are required.'); return; }
    setError('');
    setLoading(true);
    try {
      await onCreateProduct(name.trim(), sku.trim());
      setName('');
      setSku('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create product.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel">
      <h2>Products</h2>

      <form className="create-form" onSubmit={handleCreate}>
        <input placeholder="Product name" value={name} onChange={e => setName(e.target.value)} />
        <input placeholder="SKU" value={sku} onChange={e => setSku(e.target.value)} />
        <button type="submit" disabled={loading}>+ Add Product</button>
        {error && <p className="field-error">{error}</p>}
      </form>

      {products.length === 0 && <p className="empty">No products yet.</p>}

      <ul className="product-list">
        {products.map(product => {
          const isOpen = expanded.has(product.id);

          // Merge warehouses with existing inventory (0 for missing entries)
          const rows = warehouses.map(w => {
            const entry = product.inventory.find(i => i.warehouseId === w.id);
            return { warehouse: w, quantity: entry?.quantity ?? 0 };
          });

          const totalStock = product.inventory.reduce((s, i) => s + i.quantity, 0);

          return (
            <li key={product.id} className="product-item">
              <button className="product-header" onClick={() => toggle(product.id)}>
                <span className="expand-icon">{isOpen ? '▾' : '▸'}</span>
                <span className="product-name">{product.name}</span>
                <span className="product-sku">{product.sku}</span>
                <span className="product-total">{totalStock} units total</span>
              </button>

              {isOpen && (
                <div className="inventory-table-wrap">
                  {warehouses.length === 0 ? (
                    <p className="empty">No warehouses exist yet.</p>
                  ) : (
                    <table className="inventory-table">
                      <thead>
                        <tr>
                          <th>Warehouse</th>
                          <th>Location</th>
                          <th>Qty</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map(({ warehouse, quantity }) => (
                          <tr key={warehouse.id}>
                            <td>{warehouse.name}</td>
                            <td className="muted">{warehouse.location ?? '—'}</td>
                            <td className={quantity === 0 ? 'qty-zero' : 'qty'}>{quantity}</td>
                            <td className="actions">
                              {(['add', 'remove', 'transfer'] as ModalType[]).map(type => (
                                <button
                                  key={type}
                                  className={`action-btn btn-${type}`}
                                  disabled={type !== 'add' && quantity === 0}
                                  onClick={() =>
                                    onStockAction({ type, product, warehouseId: warehouse.id, currentQuantity: quantity })
                                  }
                                >
                                  {type.charAt(0).toUpperCase() + type.slice(1)}
                                </button>
                              ))}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
