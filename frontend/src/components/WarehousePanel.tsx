import { useState } from 'react';
import type { Warehouse } from '../types';

interface Props {
  warehouses: Warehouse[];
  onCreateWarehouse: (name: string, location: string) => Promise<void>;
}

export function WarehousePanel({ warehouses, onCreateWarehouse }: Props) {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { setError('Name is required.'); return; }
    setError('');
    setLoading(true);
    try {
      await onCreateWarehouse(name.trim(), location.trim());
      setName('');
      setLocation('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create warehouse.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel">
      <h2>Warehouses</h2>

      <form className="create-form" onSubmit={handleCreate}>
        <input placeholder="Warehouse name" value={name} onChange={e => setName(e.target.value)} />
        <input placeholder="Location (optional)" value={location} onChange={e => setLocation(e.target.value)} />
        <button type="submit" disabled={loading}>+ Add Warehouse</button>
        {error && <p className="field-error">{error}</p>}
      </form>

      {warehouses.length === 0 && <p className="empty">No warehouses yet.</p>}

      <ul className="warehouse-list">
        {warehouses.map(w => (
          <li key={w.id} className="warehouse-item">
            <span className="warehouse-name">{w.name}</span>
            {w.location && <span className="muted"> · {w.location}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
