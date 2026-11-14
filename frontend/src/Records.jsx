import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getBills, deleteBill } from './api';
import { Search, Edit2, Trash2, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLocale } from './locale';

export default function Records() {
  const { t } = useLocale();
  const [bills, setBills]     = useState([]);
  const [search, setSearch]   = useState('');
  const [status, setStatus]   = useState('');
  const [type, setType]       = useState('');
  const [page, setPage]       = useState(1);
  const [total, setTotal]     = useState(0);
  const [pages, setPages]     = useState(1);
  const [loading, setLoading] = useState(true);

  const TYPE_LABEL = { sale: t('types.sale'), purchase: t('types.purchase'), exchange: t('types.exchange') };

  const load = useCallback(async () => {
    try {
      const r = await getBills({ search, status, type, page, limit: 15 });
      setBills(r.data.bills); setTotal(r.data.total); setPages(r.data.pages);
    } finally { setLoading(false); }
  }, [search, status, type, page]);

  useEffect(() => { load(); }, [load]);

  const changeFilter = (setter, value) => {
    setter(value);
    setPage(1);
    setLoading(true);
  };

  const changePage = value => {
    setPage(value);
    setLoading(true);
  };

  const handleDelete = async (id, billNo) => {
    if (!confirm(t('records.deleteConfirm', { bill: billNo }))) return;
    await deleteBill(id);
    toast.success(t('records.billDeleted'));
    setLoading(true);
    load();
  };

  const fmt = n => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">{t('records.title')}</h1>
        <span style={{ color: 'var(--muted)', fontSize: 13 }}>
          {t('records.billsCount', { count: total, plural: total !== 1 ? 's' : '' })}
        </span>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
          <Search size={15} className="icon" />
          <input value={search} onChange={e => changeFilter(setSearch, e.target.value)} placeholder={t('records.searchPlaceholder')} />
        </div>
        <select value={type} onChange={e => changeFilter(setType, e.target.value)} style={{ width: 'auto', minWidth: 150 }}>
          <option value="">{t('records.allTypes')}</option>
          <option value="sale">{t('records.saleOnly')}</option>
          <option value="purchase">{t('records.oldPurchase')}</option>
          <option value="exchange">{t('records.exchange')}</option>
        </select>
        <select value={status} onChange={e => changeFilter(setStatus, e.target.value)} style={{ width: 'auto', minWidth: 140 }}>
          <option value="">{t('records.allStatuses')}</option>
          {['Paid', 'Pending', 'Partial'].map(value => <option key={value} value={value}>{t(`statusLabels.${value}`)}</option>)}
        </select>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          {loading ? <div className="empty-state"><p>{t('records.loading')}</p></div>
          : bills.length === 0 ? (
            <div className="empty-state"><Search size={40} /><p style={{ marginTop: 8 }}>{t('records.noBillsFound')}{search ? t('records.forSearch', { query: search }) : ''}</p></div>
          ) : (
            <table>
              <thead><tr>
                <th>{t('records.headers.billNumber')}</th><th>{t('records.headers.type')}</th><th>{t('records.headers.customer')}</th><th>{t('records.headers.date')}</th>
                <th className="amount">{t('records.headers.billTotal')}</th><th className="amount">{t('records.headers.oldUtensils')}</th><th className="amount">{t('records.headers.netPayable')}</th><th>{t('records.headers.status')}</th><th>{t('records.headers.actions')}</th>
              </tr></thead>
              <tbody>
                {bills.map(b => (
                  <tr key={b._id}>
                    <td><span style={{ color: 'var(--accent)', fontWeight: 700 }}>{b.billNumber}</span></td>
                    <td><span className="type-label">{TYPE_LABEL[b.billType]}</span></td>
                    <td style={{ fontWeight: 600 }}>{b.customerName}</td>
                    <td style={{ color: 'var(--muted)' }}>{new Date(b.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="amount">{fmt(b.grossTotal)}</td>
                    <td className="amount" style={{ color: 'var(--accent2)' }}>{b.oldUtensilsTotal > 0 ? `− ${fmt(b.oldUtensilsTotal)}` : '—'}</td>
                    <td className="amount" style={{ fontWeight: 700 }}>{fmt(b.netPayable)}</td>
                    <td><span className={`badge badge-${b.paymentStatus.toLowerCase()}`}>{t(`statusLabels.${b.paymentStatus}`)}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 5 }}>
                        <Link to={`/bill/${b._id}`}><button className="btn-secondary btn-sm" title={t('records.view')}><Eye size={13} /></button></Link>
                        <Link to={`/edit/${b._id}`}><button className="btn-secondary btn-sm" title={t('records.edit')}><Edit2 size={13} /></button></Link>
                        <button className="btn-danger btn-sm" onClick={() => handleDelete(b._id, b.billNumber)} title={t('records.delete')}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {pages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, padding: '14px', borderTop: '1px solid var(--border)' }}>
            <button className="btn-secondary btn-sm" disabled={page === 1} onClick={() => changePage(page - 1)}><ChevronLeft size={14} /></button>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>{t('records.pageOf', { page, pages })}</span>
            <button className="btn-secondary btn-sm" disabled={page === pages} onClick={() => changePage(page + 1)}><ChevronRight size={14} /></button>
          </div>
        )}
      </div>
    </div>
  );
}
