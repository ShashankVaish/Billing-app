import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getBill } from './api';
import { Edit2, Printer, ArrowLeft, ShoppingCart, Recycle } from 'lucide-react';
import { useLocale } from './locale';

export default function BillView() {
  const { t } = useLocale();
  const TYPE_LABELS = { sale: t('types.sale'), purchase: t('types.purchase'), exchange: t('billForm.exchange') };
  const TYPE_COLORS = { sale: 'var(--blue)', purchase: 'var(--accent2)', exchange: 'var(--accent)' };
  const { id } = useParams();
  const [bill, setBill] = useState(null);
  useEffect(() => { getBill(id).then(r => setBill(r.data)); }, [id]);
  if (!bill) return <div className="page"><p style={{ color: 'var(--muted)' }}>{t('records.loading')}</p></div>;

  const fmt = n => '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const showItems = bill.billType === 'sale' || bill.billType === 'exchange';
  const showOld   = bill.billType === 'purchase' || bill.billType === 'exchange';
  const balance   = (bill.netPayable || 0) - (bill.paidAmount || 0);
  const refundDue = showOld && (bill.oldUtensilsTotal || 0) > (bill.grossTotal || 0)
    ? (bill.oldUtensilsTotal || 0) - (bill.grossTotal || 0) : 0;

  return (
    <div className="page">
      <div className="page-header no-print">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link to="/records"><button className="btn-secondary btn-sm"><ArrowLeft size={14} /></button></Link>
          <h1 className="page-title">{t('dashboard.billNumber')} {bill.billNumber}</h1>
          <span style={{ background: TYPE_COLORS[bill.billType], color: '#fff', fontSize: 11, padding: '2px 10px', borderRadius: 20, fontWeight: 700 }}>
            {TYPE_LABELS[bill.billType]}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-secondary" onClick={() => window.print()} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Printer size={15} /> {t('billView.print')}</button>
          <Link to={`/edit/${bill._id}`}><button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Edit2 size={15} /> {t('billView.edit')}</button></Link>
        </div>
      </div>

      <div className="card print-invoice">
        {/* Header */}
        <div style={{ borderBottom: '2px solid var(--accent)', paddingBottom: 16, marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
            <div>
              {/* <div style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 800, color: 'var(--accent)' }}>⚙ WholeSale Billing</div> */}
              {/* <div style={{ color: 'var(--muted)', fontSize: 12 }}>Utensils Wholesale</div> */}
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontFamily: 'Syne', fontSize: 18, fontWeight: 800 }}>
                {bill.billType === 'purchase' ? t('billView.purchaseReceipt') : t('billView.invoice')}
              </div>
              <div style={{ color: 'var(--accent)', fontWeight: 700 }}>{bill.billNumber}</div>
              <div style={{ color: 'var(--muted)', fontSize: 12 }}>{new Date(bill.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</div>
            </div>
          </div>
        </div>

        {/* Customer */}
        <div style={{ marginBottom: 20, background: 'var(--surface2)', borderRadius: 10, padding: '12px 16px' }}>
          <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6 }}>
            {bill.billType === 'purchase' ? t('billView.receivedFrom') : t('billView.billTo')}
          </div>
          <div style={{ fontFamily: 'Syne', fontSize: 17, fontWeight: 700 }}>{bill.customerName}</div>
          {bill.customerPhone   && <div style={{ color: 'var(--muted)', fontSize: 13 }}>📞 {bill.customerPhone}</div>}
          {bill.customerAddress && <div style={{ color: 'var(--muted)', fontSize: 13 }}>📍 {bill.customerAddress}</div>}
        </div>

        {/* New Items */}
        {showItems && bill.items?.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1, color: 'var(--blue)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <ShoppingCart size={13} /> {t('billView.newItemsSold')}
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead><tr><th>#</th><th>{t('billForm.itemName')}</th><th>{t('billView.qty')}</th><th>{t('billView.unit')}</th><th>{t('billView.mrp')}</th><th>{t('billView.actualCost')}</th><th>{t('billView.total')}</th></tr></thead>
                <tbody>
                  {bill.items.map((it, i) => (
                    <tr key={i}>
                      <td style={{ color: 'var(--muted)' }}>{i + 1}</td>
                      <td style={{ fontWeight: 600 }}>{it.itemName}</td>
                      <td>{it.quantity}</td>
                      <td style={{ color: 'var(--muted)' }}>{it.unit}</td>
                      <td style={{ color: 'var(--muted)', textDecoration: 'line-through' }}>{fmt(it.mrp)}</td>
                      <td>{fmt(it.actualCost)}</td>
                      <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{fmt(it.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Old Utensils */}
        {showOld && bill.oldUtensils?.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1, color: 'var(--accent2)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Recycle size={13} /> {t('billView.oldUtensilsReceived')}
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead><tr><th>#</th><th>{t('billForm.itemName')}</th><th>{t('billView.qtyWt')}</th><th>{t('billView.unit')}</th><th>{t('billView.ratePerUnit')}</th><th>{t('billView.value')}</th></tr></thead>
                <tbody>
                  {bill.oldUtensils.map((it, i) => (
                    <tr key={i}>
                      <td style={{ color: 'var(--muted)' }}>{i + 1}</td>
                      <td style={{ fontWeight: 600 }}>{it.itemName}</td>
                      <td>{it.quantity}</td>
                      <td style={{ color: 'var(--muted)' }}>{it.unit}</td>
                      <td>{fmt(it.ratePerUnit)}</td>
                      <td style={{ fontWeight: 700, color: 'var(--accent2)' }}>{fmt(it.totalValue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Totals */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <div style={{ minWidth: 280 }}>
            {showItems && <>
              <div className="tot-row"><span>{t('billForm.subTotal')}</span><span>{fmt(bill.subTotal)}</span></div>
              {bill.discount > 0 && <div className="tot-row"><span>{t('billForm.discount')}</span><span style={{ color: 'var(--red)' }}>− {fmt(bill.discount)}</span></div>}
              <div className="tot-row"><span>{t('billForm.billTotal')}</span><span style={{ fontWeight: 600 }}>{fmt(bill.grossTotal)}</span></div>
            </>}
            {showOld && (
              <div className="tot-row" style={{ color: 'var(--accent2)' }}>
                <span>{t('billView.oldUtensilsValue')}</span><span>− {fmt(bill.oldUtensilsTotal)}</span>
              </div>
            )}
            <div className="tot-row grand">
              <span>{refundDue > 0 ? t('billView.refundToCustomer') : t('billView.netPayable')}</span>
              <span style={{ color: refundDue > 0 ? 'var(--green)' : 'var(--accent)' }}>
                {fmt(refundDue > 0 ? refundDue : bill.netPayable)}
              </span>
            </div>
            {bill.paidAmount > 0 && <div className="tot-row" style={{ color: 'var(--green)' }}><span>{t('billView.paid')}</span><span>{fmt(bill.paidAmount)}</span></div>}
            {balance > 0 && !refundDue && <div className="tot-row" style={{ color: 'var(--red)' }}><span>Balance Due</span><span>{fmt(balance)}</span></div>}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)', flexWrap: 'wrap', gap: 10 }}>
          <span className={`badge badge-${bill.paymentStatus.toLowerCase()}`} style={{ fontSize: 13, padding: '4px 14px' }}>{t(`statusLabels.${bill.paymentStatus}`)}</span>
          {bill.notes && <span style={{ color: 'var(--muted)', fontSize: 13, fontStyle: 'italic' }}>{t('billView.note')} {bill.notes}</span>}
        </div>
      </div>

      <style>{`
        .tot-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid var(--border); }
        .tot-row.grand { font-family: 'Syne', sans-serif; font-size: 16px; font-weight: 800; border: none; padding-top: 8px; }
        @media print {
          .no-print { display: none !important; }
          body { background: white; color: #111; margin: 0; }
          .print-invoice { background: white; border: none; margin: 0; padding: 10px 8px; width: auto; }
          .print-invoice > div { margin: 0; }
          .print-invoice table { width: 100%; border-collapse: collapse; font-size: 10px; margin: 0; }
          .print-invoice th,
          .print-invoice td { padding: 4px 6px; border: 1px solid #ccc; }
          .print-invoice th { font-weight: 700; }
          .print-invoice td { line-height: 1.2; }
          .print-invoice .tot-row { padding: 4px 0; }
          .print-invoice .tot-row.grand { font-size: 14px; padding-top: 6px; }
          .print-invoice span[class*="badge"] { padding: 2px 6px !important; font-size: 9px !important; }
          .print-invoice h1, .print-invoice h3 { font-size: 14px !important; }
          .print-invoice div[style*="font-size: 18px"] { font-size: 12px !important; }
          .print-invoice table,
          .print-invoice tr { page-break-inside: avoid; }
          :root { --text: #111; --surface2: #fff; --border: #ddd; --muted: #444; --accent: #111; --accent2: #111; }
        }
      `}</style>
    </div>
  );
}
