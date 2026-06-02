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
          <span className="logo-mark">⚙</span>
          <div>
            <div className="logo-name">WholeSale</div>
            <div className="logo-sub">Billing System</div>
          </div>
          <button className="close-btn" onClick={onClose}><X size={18} /></button>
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
      <style>{`
        .sidebar {
          width: 220px; min-height: 100vh;
          background: var(--surface);
          border-right: 1px solid var(--border);
          display: flex; flex-direction: column;
          position: fixed; top: 0; left: 0; z-index: 100;
          transform: translateX(0);
          transition: transform 0.25s;
        }
        .sidebar-logo {
          display: flex; align-items: center; gap: 10px;
          padding: 20px 16px 16px;
          border-bottom: 1px solid var(--border);
        }
        .logo-mark { font-size: 26px; line-height: 1; }
        .logo-name { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 15px; }
        .logo-sub  { font-size: 10px; color: var(--muted); letter-spacing: 0.5px; }
        .close-btn { display: none; background: transparent; color: var(--muted); margin-left: auto; padding: 4px; }
        .sidebar-nav { flex: 1; padding: 14px 10px; display: flex; flex-direction: column; gap: 4px; }
        .nav-link {
          display: flex; align-items: center; gap: 10px;
          padding: 10px 12px; border-radius: 8px;
          color: var(--muted); text-decoration: none;
          font-weight: 500; transition: all 0.15s;
        }
        .nav-link:hover { color: var(--text); background: var(--surface2); }
        .nav-link.active { color: var(--accent); background: rgba(240,165,0,0.1); font-weight: 700; }
        .sidebar-footer { padding: 14px 16px; font-size: 10px; color: var(--muted); border-top: 1px solid var(--border); display: flex; flex-direction: column; gap: 10px; }
        .lang-toggle {
          background: transparent;
          border: 1px solid var(--border);
          color: var(--text);
          padding: 6px 10px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 12px;
          text-align: left;
        }
        .lang-toggle:hover { background: var(--surface2); }
        .overlay { display: none; }

        @media (max-width: 768px) {
          .sidebar { transform: translateX(-100%); }
          .sidebar.open { transform: translateX(0); }
          .close-btn { display: block; }
          .overlay { display: block; position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 99; }
        }
      `}</style>
    </>
  );
}
