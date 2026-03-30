import { useState } from 'react';
import type { ModalState, Warehouse } from '../types';

interface Props extends ModalState {
  warehouses: Warehouse[];
  onSubmit: (quantity: number, toWarehouseId?: number) => Promise<void>;
  onClose: () => void;
}

const TITLES = { add: 'Add Stock', remove: 'Remove Stock', transfer: 'Transfer Stock' };

export function StockModal({ type, product, warehouseId, currentQuantity, warehouses, onSubmit, onClose }: Props) {
  const [quantity, setQuantity] = useState('');
  const [toWarehouseId, setToWarehouseId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const sourceWarehouse = warehouses.find(w => w.id === warehouseId);
  const otherWarehouses = warehouses.filter(w => w.id !== warehouseId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const qty = parseInt(quantity, 10);
    if (!qty || qty <= 0) { setError('Enter a valid positive quantity.'); return; }
    if (type !== 'add' && qty > currentQuantity) {
      setError(`Quantity exceeds available stock (${currentQuantity}).`);
      return;
    }
    if (type === 'transfer' && !toWarehouseId) { setError('Select a destination warehouse.'); return; }

    setError('');
    setLoading(true);
    try {
      await onSubmit(qty, toWarehouseId ? parseInt(toWarehouseId, 10) : undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed.');
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{TITLES[type]}</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="modal-meta">
          <span className="tag">{product.sku}</span>
          <strong>{product.name}</strong>
          {sourceWarehouse && <> — <span>{sourceWarehouse.name}</span></>}
          {type !== 'add' && (
            <span className="stock-avail"> · Available: <strong>{currentQuantity}</strong></span>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Quantity</label>
            <input
              type="number"
              min={1}
              max={type !== 'add' ? currentQuantity : undefined}
              value={quantity}
              onChange={e => setQuantity(e.target.value)}
              autoFocus
              required
            />
          </div>

          {type === 'transfer' && (
            <div className="field">
              <label>Destination Warehouse</label>
              <select value={toWarehouseId} onChange={e => setToWarehouseId(e.target.value)} required>
                <option value="">Select warehouse…</option>
                {otherWarehouses.map(w => (
                  <option key={w.id} value={w.id}>{w.name}{w.location ? ` (${w.location})` : ''}</option>
                ))}
              </select>
            </div>
          )}

          {error && <p className="field-error">{error}</p>}

          <div className="modal-actions">
            <button type="button" onClick={onClose} disabled={loading}>Cancel</button>
            <button type="submit" className={`btn-${type}`} disabled={loading}>
              {loading ? 'Processing…' : TITLES[type]}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
