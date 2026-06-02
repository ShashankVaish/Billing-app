import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';
import Dashboard from './Dashboard';
import BillForm from './BillForm';
import Records from './Records';
import BillView from './BillView';
import { LocaleContext, translate, LOCALES } from './locale';

export default function App() {
  const [sideOpen, setSideOpen] = useState(false);
  const [lang, setLang] = useState('en');
  const t = (key, vars) => translate(lang, key, vars);

  return (
    <LocaleContext.Provider value={{ lang, setLang, t }}>
      <BrowserRouter>
        <div style={{ display: 'flex', minHeight: '100vh' }}>
          <Sidebar open={sideOpen} onClose={() => setSideOpen(false)} />

          <div style={{ flex: 1, marginLeft: 220, minHeight: '100vh' }} className="main-content">
            <div className="topbar">
              <button className="menu-btn" onClick={() => setSideOpen(true)}><Menu size={20} /></button>
              <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 16 }}>⚙ {t('appTitle')}</span>
              <button className="btn-secondary btn-sm" style={{ marginLeft: 'auto' }} onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}>
                {lang === 'en' ? LOCALES.hi : LOCALES.en}
              </button>
            </div>

            <Routes>
              <Route path="/"          element={<Dashboard />} />
              <Route path="/new-bill"  element={<BillForm />} />
              <Route path="/edit/:id"  element={<BillForm />} />
              <Route path="/records"   element={<Records />} />
              <Route path="/bill/:id"  element={<BillView />} />
            </Routes>
          </div>
        </div>

        <Toaster position="top-right" toastOptions={{
          style: { background: '#1e2333', color: '#e8eaf0', border: '1px solid #2a3045' },
          success: { iconTheme: { primary: '#22c55e', secondary: '#0d0f14' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#0d0f14' } },
        }} />

        <style>{`
          .topbar { display: none; align-items: center; gap: 12px; padding: 12px 16px; background: var(--surface); border-bottom: 1px solid var(--border); }
          .menu-btn { background: transparent; color: var(--text); padding: 4px; }
          .btn-secondary.btn-sm { font-size: 12px; padding: 8px 10px; }
          @media (max-width: 768px) {
            .topbar { display: flex; }
            .main-content { margin-left: 0 !important; }
          }
        `}</style>
      </BrowserRouter>
    </LocaleContext.Provider>
  );
}
