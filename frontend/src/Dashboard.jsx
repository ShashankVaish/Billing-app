import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStats, getBills } from './api';
import { FilePlus } from 'lucide-react';
import { useLocale } from './locale';

export default function Dashboard() {
  const { t } = useLocale();
  const [stats, setStats]   = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    getStats().then(r => setStats(r.data));
    getBills({ limit: 6 }).then(r => setRecent(r.data.bills));
  }, []);

  const fmt = n => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });
  const TYPE_LABEL = { sale: t('types.sale'), purchase: t('types.purchase'), exchange: t('types.exchange') };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">{t('dashboard.title')}</h1>
        <Link to="/new-bill"><button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FilePlus size={16} /> {t('dashboard.newBill')}</button></Link>
      </div>

      <div className="stat-cards">
        <div className="stat-card"><div className="stat-label">{t('dashboard.totalBills')}</div><div className="stat-value">{stats?.totalBills ?? '—'}</div></div>
        <div className="stat-card"><div className="stat-label">{t('dashboard.totalRevenue')}</div><div className="stat-value">{fmt(stats?.totalRevenue)}</div></div>
        <div className="stat-card"><div className="stat-label">{t('dashboard.collected')}</div><div className="stat-value">{fmt(stats?.collected)}</div></div>
        <div className="stat-card"><div className="stat-label">{t('dashboard.outstanding')}</div><div className="stat-value">{fmt((stats?.totalRevenue||0)-(stats?.collected||0))}</div></div>
        <div className="stat-card"><div className="stat-label">{t('dashboard.oldUtensilsReceived')}</div><div className="stat-value">{fmt(stats?.oldUtensilsTotal)}</div></div>
        <div className="stat-card"><div className="stat-label">{t('dashboard.pendingBills')}</div><div className="stat-value">{stats?.pending ?? '—'}</div></div>
      </div>

      <div className="bill-counts">
        {[[t('dashboard.sales'), stats?.sales], [t('dashboard.oldPurchases'), stats?.purchases], [t('dashboard.exchanges'), stats?.exchanges]].map(([label, val]) => (
          <span key={label}>{label}<strong>{val ?? '—'}</strong></span>
        ))}
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.5 }}>{t('dashboard.recentBills')}</h3>
          <Link to="/records" style={{ color: 'var(--accent)', fontSize: 13, textDecoration: 'none' }}>{t('dashboard.viewAll')}</Link>
        </div>
        {recent.length === 0 ? (
          <div className="empty-state"><p>{t('dashboard.noBills')}</p></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead><tr><th>{t('dashboard.billNumber')}</th><th>{t('dashboard.type')}</th><th>{t('dashboard.customer')}</th><th>{t('dashboard.date')}</th><th className="amount">{t('dashboard.netPayable')}</th><th>{t('dashboard.status')}</th></tr></thead>
              <tbody>
                {recent.map(b => (
                  <tr key={b._id}>
                    <td><Link to={`/bill/${b._id}`} style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>{b.billNumber}</Link></td>
                    <td><span className="type-label">{TYPE_LABEL[b.billType]}</span></td>
                    <td>{b.customerName}</td>
                    <td style={{ color: 'var(--muted)' }}>{new Date(b.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="amount" style={{ fontWeight: 600 }}>{fmt(b.netPayable)}</td>
                    <td><span className={`badge badge-${b.paymentStatus.toLowerCase()}`}>{t(`statusLabels.${b.paymentStatus}`)}</span></td>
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
