'use client';

import { useEffect, useState } from 'react';
import { getAlerts } from '@/lib/api';
import { connect, disconnect, connected } from '@/lib/ws';
import { Alert } from '@/lib/types';

export default function AlertasPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getAlerts();
        setAlerts(Array.isArray(data) ? data : []);
      } catch (e: any) {
        setError(e?.message || 'Error cargando alertas');
      } finally {
        setLoading(false);
      }
    };
    load();
    connect(undefined, {
      onAlerts: list => setAlerts(Array.isArray(list) ? list : []),
      onAlert: a => setAlerts(prev => [a as any, ...prev])
    });
    const interval = setInterval(() => {
      if (!connected()) load();
    }, 30000);
    return () => {
      disconnect();
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="bg-[var(--panel)] border border-[#1e2835] rounded-lg p-6">
      <h2 className="text-lg font-semibold mb-4">Alertas registradas</h2>
      {loading && <div>Cargando...</div>}
      {error && <div className="error">{error}</div>}
      <ul className="list">
        {alerts.map((a) => (
          <li key={a.id} className="listItem">
            <div className="listTitle">{a.reason}</div>
            <div className="listMeta">Severidad: {a.severity}</div>
            <div className="listMeta">{new Date(a.timestamp).toLocaleString()}</div>
          </li>
        ))}
        {!alerts.length && !loading && <li className="listItem">Sin datos</li>}
      </ul>
    </div>
  );
}