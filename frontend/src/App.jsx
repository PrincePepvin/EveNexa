import React, { useEffect, useMemo, useState } from 'react';
import { screens } from './data/screens.js';
import { resolveRoute } from './routes/index.js';
import CustomerLayout from './layouts/CustomerLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import { themes } from './components/common/AppearanceControl.jsx';

const CUSTOMER_SESSION_KEY = 'evenexa-customer-session';
const ADMIN_SESSION_KEY = 'evenexa-admin-session';
const THEME_KEY = 'evenexa-theme';

function readSession(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch {
    return null;
  }
}

export default function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [customer, setCustomer] = useState(() => readSession(CUSTOMER_SESSION_KEY));
  const [admin, setAdmin] = useState(() => readSession(ADMIN_SESSION_KEY));
  const [theme, setThemeState] = useState(() => {
    const savedTheme = localStorage.getItem(THEME_KEY);
    return themes.some((option) => option.id === savedTheme) ? savedTheme : 'ivory';
  });
  const route = useMemo(() => resolveRoute(path, screens), [path]);
  const screen = route.screen;
  const ActivePage = route.Page;

  const navigate = (nextPath) => {
    if (!nextPath) return;
    const url = new URL(nextPath, window.location.origin);
    if (window.location.pathname + window.location.hash !== url.pathname + url.hash) {
      window.history.pushState({}, '', `${url.pathname}${url.search}${url.hash}`);
    }
    setPath(url.pathname);
    if (url.hash) {
      window.setTimeout(() => document.getElementById(decodeURIComponent(url.hash.slice(1)))?.scrollIntoView({ behavior: 'smooth' }), 80);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const setTheme = (nextTheme) => {
    setThemeState(nextTheme);
    localStorage.setItem(THEME_KEY, nextTheme);
  };

  const loginCustomer = (profile) => {
    const session = { ...profile, signedInAt: new Date().toISOString(), sample: true };
    localStorage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify(session));
    setCustomer(session);
  };
  const logoutCustomer = () => {
    localStorage.removeItem(CUSTOMER_SESSION_KEY);
    setCustomer(null);
    navigate('/');
  };
  const loginAdmin = (profile) => {
    const session = { ...profile, signedInAt: new Date().toISOString(), sample: true };
    localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
    setAdmin(session);
  };
  const logoutAdmin = () => {
    localStorage.removeItem(ADMIN_SESSION_KEY);
    setAdmin(null);
    navigate('/admin/login');
  };

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = themes.find((option) => option.id === theme)?.mode || 'light';
  }, [theme]);

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const isAdminRoute = screen.group === 'Admin';
    const isAdminLogin = screen.id === 'evenexa_admin_login';
    const isCustomerPrivate = screen.group === 'Customer' && [
      'evenexa_customer_dashboard', 'evenexa_event_category', 'evenexa_event_details',
      'evenexa_customer_venue_details', 'evenexa_service_selection', 'evenexa_food_catering_customization',
      'evenexa_decoration_customization', 'evenexa_lighting_customization', 'evenexa_sound_system_customization',
      'evenexa_ai_planning_assistant', 'evenexa_ai_planning_summary', 'evenexa_shared_budget_summary',
      'evenexa_booking_review', 'evenexa_booking_request_confirmation', 'evenexa_admin_quotation_display',
      'evenexa_payment', 'evenexa_payment_receipt', 'evenexa_booking_history',
      'evenexa_customer_profile_notifications',
    ].includes(screen.id);
    if (isAdminRoute && !isAdminLogin && !admin) navigate('/admin/login');
    else if (isCustomerPrivate && !customer) navigate('/customer/login');
  }, [screen, customer, admin]);

  return <div className="app-shell" data-theme={theme}>
    {screen.group === 'Admin'
      ? <AdminLayout screen={screen} navigate={navigate} admin={admin} onLogout={logoutAdmin} theme={theme} setTheme={setTheme}>
          <ActivePage screen={screen} navigate={navigate} onLogin={loginAdmin} adminSession={admin} theme={theme} setTheme={setTheme} />
        </AdminLayout>
      : <CustomerLayout screen={screen} navigate={navigate} customer={customer} onLogout={logoutCustomer} theme={theme} setTheme={setTheme}>
          <ActivePage
            screen={screen}
            navigate={navigate}
            customerSession={customer}
            onCustomerLogin={loginCustomer}
            onCustomerLogout={logoutCustomer}
            theme={theme}
            setTheme={setTheme}
          />
        </CustomerLayout>}
  </div>;
}
