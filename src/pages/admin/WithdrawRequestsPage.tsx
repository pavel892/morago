import { useEffect, useState } from 'react';
import api from '../../services/api';


type Withdrawal = {
  id: number;
  translatorName: string;
  amount: number;
  status: 'PENDING' | 'COMPLETED' | 'REJECTED';
  createdAt: string;
};

export default function WithdrawRequestsPage() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadWithdrawals();
  }, []);

  const loadWithdrawals = async () => {
    try {
      setLoading(true);
      setError(null);

      // ✅ список заявок для админа
      const res = await api.get('/admin/withdrawals');
      setWithdrawals(res.data);
    } catch (e: any) {
      setError(
        e?.response?.data?.message || 'Failed to load withdrawals'
      );
    } finally {
      setLoading(false);
    }
  };

  const approve = async (id: number) => {
    try {
      // ✅ approve КОНКРЕТНОЙ заявки
      await api.post(`/admin/withdrawals/${id}/approve`);
      loadWithdrawals();
    } catch (e: any) {
      alert(
        e?.response?.data?.message || 'Failed to approve withdrawal'
      );
    }
  };

  return (
    <div className="admin-withdrawals">
      <h1>Withdraw Requests</h1>

      {loading && <p>Loading...</p>}
      {error && <p className="error-text">{error}</p>}

      {withdrawals.map(w => (
        <div key={w.id} className="withdraw-card">
          <p><strong>{w.translatorName}</strong></p>
          <p>{w.amount} won</p>
          <p>Status: {w.status}</p>

          {w.status === 'PENDING' && (
            <button onClick={() => approve(w.id)}>
              Approve
            </button>
          )}
        </div>
      ))}
    </div>
  );
}