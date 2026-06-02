import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStats, getBills } from './api';
import { FilePlus } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats]   = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    getStats().then(r => setStats(r.data));
    getBills({ limit: 6 }).then(r => setRecent(r.data.bills));
  }, []);

  const fmt = n => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });
  const TYPE_BADGE = { sale: '#1e3a5f', purchase: '#4a1a08', exchange: '#3a2800' };
  const TYPE_COLOR = { sale: '#93c5fd', purchase: '#fca87a', exchange: '#fde68a' };
  const TYPE_LABEL = { sale: 'Sale', purchase: 'Old Purchase', exchange: 'Exchange' };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <Link to="/new-bill"><button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FilePlus size={16} /> New Bill</button></Link>
      </div>

      <div className="stat-cards">
        <div className="stat-card"><div className="stat-label">Total Bills</div><div className="stat-value accent">{stats?.totalBills ?? '—'}</div></div>
        <div className="stat-card"><div className="stat-label">Total Revenue</div><div className="stat-value accent">{fmt(stats?.totalRevenue)}</div></div>
        <div className="stat-card"><div className="stat-label">Collected</div><div className="stat-value green">{fmt(stats?.collected)}</div></div>
        <div className="stat-card"><div className="stat-label">Outstanding</div><div className="stat-value red">{fmt((stats?.totalRevenue||0)-(stats?.collected||0))}</div></div>
        <div className="stat-card"><div className="stat-label">Old Utensils Received</div><div className="stat-value" style={{ color: 'var(--accent2)', fontSize: 22 }}>{fmt(stats?.oldUtensilsTotal)}</div></div>
        <div className="stat-card"><div className="stat-label">Pending Bills</div><div className="stat-value red">{stats?.pending ?? '—'}</div></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 24 }}>
        {[['Sales', stats?.sales, 'var(--blue)'], ['Old Purchases', stats?.purchases, 'var(--accent2)'], ['Exchanges', stats?.exchanges, 'var(--accent)']].map(([label, val, color]) => (
          <div key={label} className="card" style={{ textAlign: 'center', padding: '14px' }}>
            <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' }}>{label}</div>
            <div style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, color }}>{val ?? '—'}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.5 }}>RECENT BILLS</h3>
          <Link to="/records" style={{ color: 'var(--accent)', fontSize: 13, textDecoration: 'none' }}>View All →</Link>
        </div>
        {recent.length === 0 ? (
          <div className="empty-state"><p>No bills yet. Create your first bill!</p></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead><tr><th>Bill #</th><th>Type</th><th>Customer</th><th>Date</th><th>Net Payable</th><th>Status</th></tr></thead>
              <tbody>
                {recent.map(b => (
                  <tr key={b._id}>
                    <td><Link to={`/bill/${b._id}`} style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>{b.billNumber}</Link></td>
                    <td><span style={{ background: TYPE_BADGE[b.billType] || '#222', color: TYPE_COLOR[b.billType] || '#fff', fontSize: 10, padding: '2px 8px', borderRadius: 10, fontWeight: 700 }}>{TYPE_LABEL[b.billType]}</span></td>
                    <td>{b.customerName}</td>
                    <td style={{ color: 'var(--muted)' }}>{new Date(b.createdAt).toLocaleDateString('en-IN')}</td>
                    <td style={{ fontWeight: 600 }}>{fmt(b.netPayable)}</td>
                    <td><span className={`badge badge-${b.paymentStatus.toLowerCase()}`}>{b.paymentStatus}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
