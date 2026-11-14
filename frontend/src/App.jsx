import { useState } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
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
      <HashRouter>
        <div style={{ display: 'flex', minHeight: '100vh' }}>
          <Sidebar open={sideOpen} onClose={() => setSideOpen(false)} />

          <div className="main-content">
            <div className="topbar">
              <button className="menu-btn" aria-label={t('sidebar.openMenu')} onClick={() => setSideOpen(true)}><Menu size={20} /></button>
              <span className="app-title">{t('appTitle')}</span>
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
          style: { background: '#fff', color: '#222b33', border: '1px solid #cdd1d6', borderRadius: '3px', boxShadow: 'none' },
          success: { iconTheme: { primary: '#27613a', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#a33333', secondary: '#fff' } },
        }} />
      </HashRouter>
    </LocaleContext.Provider>
  );
}
