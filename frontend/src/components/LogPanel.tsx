import type { StockLog } from '../types';

const OP_LABELS: Record<string, string> = {
  add: 'Added',
  remove: 'Removed',
  transfer_out: 'Transferred out',
  transfer_in: 'Transferred in',
};

const OP_CLASS: Record<string, string> = {
  add: 'op-add',
  remove: 'op-remove',
  transfer_out: 'op-transfer',
  transfer_in: 'op-transfer',
};

interface Props {
  logs: StockLog[];
}

export function LogPanel({ logs }: Props) {
  if (logs.length === 0) return null;

  return (
    <section className="panel log-panel">
      <h2>Recent Activity</h2>
      <table className="log-table">
        <thead>
          <tr>
            <th>Time</th>
            <th>Operation</th>
            <th>Product</th>
            <th>Warehouse</th>
            <th>Qty</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {logs.map(log => (
            <tr key={log.id}>
              <td className="muted">{new Date(log.createdAt).toLocaleString()}</td>
              <td>
                <span className={`op-badge ${OP_CLASS[log.operation] ?? ''}`}>
                  {OP_LABELS[log.operation] ?? log.operation}
                </span>
              </td>
              <td>{log.inventory.product.name} <span className="muted">({log.inventory.product.sku})</span></td>
              <td>{log.inventory.warehouse.name}</td>
              <td className="qty">{log.quantity}</td>
              <td className="muted">{log.note ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
