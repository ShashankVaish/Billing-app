import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createBill, updateBill, getBill } from './api';
import { Plus, Trash2, Save, ShoppingCart, Recycle, ArrowLeftRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLocale } from './locale';

const UNITS     = ['pcs', 'kg', 'g', 'dozen', 'box', 'set'];
const OLD_UNITS = ['kg', 'g', 'pcs', 'dozen'];

const emptyItem    = () => ({ itemName: '', quantity: 1, unit: 'pcs',  mrp: '',  actualCost: '', total: 0 });
const emptyOldItem = () => ({ itemName: '', quantity: 1, unit: 'kg',   ratePerUnit: '', totalValue: 0 });

export default function BillForm() {
  const { t } = useLocale();
  const BILL_TYPES = [
    { value: 'sale',     label: t('billForm.saleOnly'),     icon: ShoppingCart,   desc: t('billForm.saleDesc') },
    { value: 'purchase', label: t('billForm.purchaseOnly'), icon: Recycle,        desc: t('billForm.purchaseDesc') },
    { value: 'exchange', label: t('billForm.exchange'),     icon: ArrowLeftRight, desc: t('billForm.exchangeDesc') },
  ];
  const nav = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    billType: 'sale',
    customerName: '', customerPhone: '', customerAddress: '',
    items: [emptyItem()],
    discount: 0,
    oldUtensils: [emptyOldItem()],
    paymentStatus: 'Pending', paidAmount: 0, notes: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (isEdit) getBill(id).then(r => setForm(r.data)); }, [id]);

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // ── new item helpers
  const setItem = (i, k, v) => {
    const items = [...form.items];
    items[i] = { ...items[i], [k]: v };
    if (k === 'quantity' || k === 'actualCost') {
      const q = parseFloat(k === 'quantity'   ? v : items[i].quantity)  || 0;
      const c = parseFloat(k === 'actualCost' ? v : items[i].actualCost) || 0;
      items[i].total = +(q * c).toFixed(2);
    }
    setForm(f => ({ ...f, items }));
  };
  const addItem    = () => setForm(f => ({ ...f, items: [...f.items, emptyItem()] }));
  const removeItem = i  => setForm(f => ({ ...f, items: f.items.filter((_, j) => j !== i) }));

  // ── old utensil helpers
  const setOld = (i, k, v) => {
    const oldUtensils = [...form.oldUtensils];
    oldUtensils[i] = { ...oldUtensils[i], [k]: v };
    if (k === 'quantity' || k === 'ratePerUnit') {
      const q = parseFloat(k === 'quantity'    ? v : oldUtensils[i].quantity)    || 0;
      const r = parseFloat(k === 'ratePerUnit' ? v : oldUtensils[i].ratePerUnit) || 0;
      oldUtensils[i].totalValue = +(q * r).toFixed(2);
    }
    setForm(f => ({ ...f, oldUtensils }));
  };
  const addOld    = () => setForm(f => ({ ...f, oldUtensils: [...f.oldUtensils, emptyOldItem()] }));
  const removeOld = i  => setForm(f => ({ ...f, oldUtensils: f.oldUtensils.filter((_, j) => j !== i) }));

  // ── computed totals
  const showItems = form.billType === 'sale' || form.billType === 'exchange';
  const showOld   = form.billType === 'purchase' || form.billType === 'exchange';

  const subTotal        = showItems ? form.items.reduce((s, it) => s + (Number(it.total) || 0), 0) : 0;
  const grossTotal      = Math.max(0, subTotal - Number(form.discount || 0));
  const oldUtensilsTotal= showOld ? form.oldUtensils.reduce((s, it) => s + (Number(it.totalValue) || 0), 0) : 0;
  const netPayable      = Math.max(0, grossTotal - oldUtensilsTotal);
  const refundDue       = showOld && oldUtensilsTotal > grossTotal ? oldUtensilsTotal - grossTotal : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerName.trim()) return toast.error(t('billForm.customerNameRequired'));
    if (showItems && form.items.some(it => !it.itemName.trim())) return toast.error(t('billForm.fillItemNames'));
    if (showOld   && form.oldUtensils.some(it => !it.itemName.trim())) return toast.error(t('billForm.fillOldNames'));
    setSaving(true);
    try {
      const payload = {
        ...form,
        items:          showItems ? form.items : [],
        oldUtensils:    showOld   ? form.oldUtensils : [],
        subTotal,
        grossTotal,
        oldUtensilsTotal,
        netPayable,
      };
      isEdit ? await updateBill(id, payload) : await createBill(payload);
      toast.success(isEdit ? t('billForm.billUpdated') : t('billForm.billSaved'));
      nav('/records');
    } catch (err) {
      toast.error(err.response?.data?.error || t('billForm.errorSaving'));
    } finally { setSaving(false); }
  };

  const fmt = n => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">{isEdit ? t('billForm.editBill') : t('billForm.newBill')}</h1>
      </div>

      <form onSubmit={handleSubmit} className="form-grid">

        {/* Bill Type Selector */}
        {!isEdit && (
          <div className="card">
            <div className="section-title" style={{ marginBottom: 14 }}>{t('billForm.billType')}</div>
            <div className="type-grid">
              {BILL_TYPES.map(({ value, label, icon: Icon, desc }) => (
                <button key={value} type="button"
                  className={`type-card ${form.billType === value ? 'active' : ''}`}
                  onClick={() => setField('billType', value)}>
                  <Icon size={22} />
                  <div className="type-label">{label}</div>
                  <div className="type-desc">{desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Customer Info */}
        <div className="card">
          <div className="section-title" style={{ marginBottom: 14 }}>{t('billForm.customerDetails')}</div>
          <div className="form-row">
            <div className="form-group">
              <label>{t('billForm.customerName')}</label>
              <input value={form.customerName} onChange={e => setField('customerName', e.target.value)} placeholder={t('billForm.customerName')} required />
            </div>
            <div className="form-group">
              <label>{t('billForm.phone')}</label>
              <input value={form.customerPhone} onChange={e => setField('customerPhone', e.target.value)} placeholder="9876543210" />
            </div>
            <div className="form-group">
              <label>{t('billForm.address')}</label>
              <input value={form.customerAddress} onChange={e => setField('customerAddress', e.target.value)} placeholder="City / Area" />
            </div>
          </div>
        </div>

        {/* New Items Table */}
        {showItems && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShoppingCart size={14} /> {t('billForm.newItemsSold')}
              </div>
              <button type="button" className="btn-primary btn-sm" onClick={addItem} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Plus size={13} /> {t('billForm.addItem')}
              </button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead><tr>
                  <th style={{ minWidth: 160 }}>Item Name</th>
                  <th style={{ minWidth: 80 }}>Qty</th>
                  <th style={{ minWidth: 80 }}>Unit</th>
                  <th style={{ minWidth: 100 }}>MRP (₹)</th>
                  <th style={{ minWidth: 110 }}>Actual Cost (₹)</th>
                  <th style={{ minWidth: 90 }}>Total (₹)</th>
                  <th></th>
                </tr></thead>
                <tbody>
                  {form.items.map((it, i) => (
                    <tr key={i}>
                      <td><input value={it.itemName} onChange={e => setItem(i, 'itemName', e.target.value)} placeholder={t('billForm.itemName')} /></td>
                      <td><input type="number" min="0" step="0.01" value={it.quantity} onChange={e => setItem(i, 'quantity', e.target.value)} /></td>
                      <td><select value={it.unit} onChange={e => setItem(i, 'unit', e.target.value)}>{UNITS.map(u => <option key={u}>{u}</option>)}</select></td>
                      <td><input type="number" min="0" step="0.01" value={it.mrp} onChange={e => setItem(i, 'mrp', e.target.value)} placeholder="0.00" /></td>
                      <td><input type="number" min="0" step="0.01" value={it.actualCost} onChange={e => setItem(i, 'actualCost', e.target.value)} placeholder="0.00" /></td>
                      <td style={{ fontWeight: 600, color: 'var(--accent)' }}>{fmt(it.total)}</td>
                      <td>{form.items.length > 1 && <button type="button" className="btn-danger btn-sm" onClick={() => removeItem(i)}><Trash2 size={13} /></button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Old Utensils Section */}
        {showOld && (
          <div className="card old-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent2)' }}>
                <Recycle size={14} /> {t('billForm.oldUtensilsReceived')}
              </div>
              <button type="button" className="btn-old btn-sm" onClick={addOld} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Plus size={13} /> {t('billForm.addOldItem')}
              </button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead><tr>
                  <th style={{ minWidth: 160 }}>Item Name</th>
                  <th style={{ minWidth: 80 }}>Qty / Wt</th>
                  <th style={{ minWidth: 80 }}>Unit</th>
                  <th style={{ minWidth: 120 }}>Rate per Unit (₹)</th>
                  <th style={{ minWidth: 100 }}>Value (₹)</th>
                  <th></th>
                </tr></thead>
                <tbody>
                  {form.oldUtensils.map((it, i) => (
                    <tr key={i}>
                      <td><input value={it.itemName} onChange={e => setOld(i, 'itemName', e.target.value)} placeholder="e.g. Old Pressure Cooker" /></td>
                      <td><input type="number" min="0" step="0.01" value={it.quantity} onChange={e => setOld(i, 'quantity', e.target.value)} /></td>
                      <td><select value={it.unit} onChange={e => setOld(i, 'unit', e.target.value)}>{OLD_UNITS.map(u => <option key={u}>{u}</option>)}</select></td>
                      <td><input type="number" min="0" step="0.01" value={it.ratePerUnit} onChange={e => setOld(i, 'ratePerUnit', e.target.value)} placeholder="0.00" /></td>
                      <td style={{ fontWeight: 600, color: 'var(--accent2)' }}>{fmt(it.totalValue)}</td>
                      <td>{form.oldUtensils.length > 1 && <button type="button" className="btn-danger btn-sm" onClick={() => removeOld(i)}><Trash2 size={13} /></button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Payment + Summary */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div className="card">
            <div className="section-title" style={{ marginBottom: 14 }}>{t('billForm.payment')}</div>
            <div className="form-grid">
              {showItems && (
                <div className="form-group">
                  <label>{t('billForm.discount')}</label>
                  <input type="number" min="0" value={form.discount} onChange={e => setField('discount', e.target.value)} />
                </div>
              )}
              <div className="form-group">
                <label>{t('billForm.paymentStatus')}</label>
                <select value={form.paymentStatus} onChange={e => setField('paymentStatus', e.target.value)}>
                  <option>Pending</option><option>Partial</option><option>Paid</option>
                </select>
              </div>
              {(form.paymentStatus === 'Partial' || form.paymentStatus === 'Paid') && (
                <div className="form-group">
                  <label>{t('billForm.amountPaid')}</label>
                  <input type="number" min="0" value={form.paidAmount} onChange={e => setField('paidAmount', e.target.value)} />
                </div>
              )}
              <div className="form-group">
                <label>{t('billForm.notes')}</label>
                <textarea rows={2} value={form.notes} onChange={e => setField('notes', e.target.value)} placeholder={t('billForm.anyRemarks')} />
              </div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div className="section-title" style={{ marginBottom: 14 }}>{t('billForm.summary')}</div>
              {showItems && <>
                <div className="summary-row"><span>{t('billForm.subTotal')}</span><span>{fmt(subTotal)}</span></div>
                {Number(form.discount) > 0 && <div className="summary-row"><span>{t('billForm.discount')}</span><span style={{ color: 'var(--red)' }}>− {fmt(form.discount)}</span></div>}
                <div className="summary-row"><span>{t('billForm.billTotal')}</span><span style={{ fontWeight: 600 }}>{fmt(grossTotal)}</span></div>
              </>}
              {showOld && (
                <div className="summary-row" style={{ color: 'var(--accent2)' }}>
                  <span>{t('billForm.oldUtensilsValue')}</span>
                  <span>− {fmt(oldUtensilsTotal)}</span>
                </div>
              )}
              <div className="summary-row grand">
                <span>{refundDue > 0 ? t('billForm.refundToCustomer') : t('billForm.netPayable')}</span>
                <span style={{ color: refundDue > 0 ? 'var(--green)' : 'var(--accent)' }}>{fmt(refundDue > 0 ? refundDue : netPayable)}</span>
              </div>
              {form.paidAmount > 0 && <div className="summary-row" style={{ color: 'var(--green)' }}><span>{t('billForm.paid')}</span><span>{fmt(form.paidAmount)}</span></div>}
            </div>
            <button type="submit" className="btn-primary" disabled={saving}
              style={{ marginTop: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%' }}>
              <Save size={16} /> {saving ? t('billForm.saving') : isEdit ? t('billForm.updateBill') : t('billForm.saveBill')}
            </button>
          </div>
        </div>
      </form>

      <style>{`
        .section-title { font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: var(--muted); }
        .summary-row { display: flex; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid var(--border); font-size: 14px; }
        .summary-row.grand { font-family: 'Syne', sans-serif; font-size: 18px; font-weight: 800; border: none; padding-top: 10px; }

        .type-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
        .type-card {
          background: var(--surface2); border: 2px solid var(--border);
          border-radius: 12px; padding: 16px 10px; text-align: center;
          display: flex; flex-direction: column; align-items: center; gap: 6px;
          color: var(--muted); transition: all 0.2s;
        }
        .type-card:hover { border-color: var(--accent); color: var(--text); }
        .type-card.active { border-color: var(--accent); background: rgba(240,165,0,0.08); color: var(--accent); }
        .type-label { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 13px; }
        .type-desc  { font-size: 11px; color: var(--muted); }
        .type-card.active .type-desc { color: var(--muted); }

        .old-card { border-color: rgba(224,92,26,0.4); background: rgba(224,92,26,0.04); }
        .btn-old {
          background: rgba(224,92,26,0.15); color: var(--accent2);
          border: 1px solid var(--accent2); border-radius: var(--radius);
          padding: 5px 12px; font-size: 12px;
        }
        .btn-old:hover { background: var(--accent2); color: #fff; }

        @media (max-width: 640px) {
          .type-grid { grid-template-columns: 1fr; }
          div[style*="grid-template-columns: 1fr 1fr"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
