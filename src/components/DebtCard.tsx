import { DebtDto } from '@/lib/api';
import { format } from 'date-fns';

export default function DebtCard({ d }: { d: DebtDto }) {
  return (
    <div className="neo p-4">
      <div className="font-semibold mb-1">{d.title}</div>
      {d.description && <div className="text-sm opacity-75 mb-2">{d.description}</div>}
      <div className="text-sm">Amount: <b>${d.amount.toFixed(2)}</b></div>
      <div className="text-sm">Due: {format(new Date(d.dueDate), 'yyyy-MM-dd')}</div>
      <div className="text-sm">Status: {d.status === 1 ? 'Paid' : 'Pending'}</div>
    </div>
  );
}
