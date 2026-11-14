import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FilePlus, FileText, X } from 'lucide-react';
import { useLocale, LOCALES } from './locale';

export default function Sidebar({ open, onClose }) {
  const { t, lang, setLang } = useLocale();
  const links = [
    { to: '/',         icon: LayoutDashboard, label: t('sidebar.dashboard') },
    { to: '/new-bill', icon: FilePlus,        label: t('sidebar.newBill') },
    { to: '/records',  icon: FileText,        label: t('sidebar.records') },
  ];

  return (
    <>
      {open && <div className="overlay" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div>
            <div className="logo-name">WholeSale</div>
            <div className="logo-sub">Billing System</div>
          </div>
          <button className="close-btn" aria-label={t('sidebar.closeMenu')} onClick={onClose}><X size={18} /></button>
        </div>
        <nav className="sidebar-nav">
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={onClose}>
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div>{t('sidebar.footer')}</div>
          <button type="button" className="lang-toggle" onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}>
            {lang === 'en' ? LOCALES.hi : LOCALES.en}
          </button>
        </div>
      </aside>
    </>
  );
}
