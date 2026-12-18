import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { planningSteps, screens } from '../../data/screens.js';
import AppearanceControl from '../common/AppearanceControl.jsx';

const templates = import.meta.glob('../../assets/stitch-screens/evenexa_*.html', { query: '?raw', import: 'default' });

function nextPlanningPath(screenId) {
  const index = planningSteps.indexOf(screenId);
  if (index >= 0 && index < planningSteps.length - 1) return screens.find((item) => item.id === planningSteps[index + 1])?.path;
  if (screenId === 'evenexa_ai_planning_assistant') return '/customer/ai-summary';
  if (screenId === 'evenexa_ai_planning_summary') return '/customer/budget';
  if (screenId === 'evenexa_booking_request_confirmation') return '/customer/quotation';
  if (screenId === 'evenexa_admin_quotation_display') return '/customer/payment';
  if (screenId === 'evenexa_payment') return '/customer/payment/receipt';
  if (screenId === 'evenexa_customer_login' || screenId === 'evenexa_customer_registration') return '/customer/dashboard';
  if (screenId === 'evenexa_admin_login') return '/admin/dashboard';
  return '/customer/planning-mode';
}

function targetFromHref(href, label, group) {
  const directPath = screens.find((item) => item.path === href)?.path;
  if (directPath) return directPath;
  const source = `${href || ''} ${label || ''}`.toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  if (group === 'Admin') {
    const adminMatches = [['login','/admin/login'],['dashboard','/admin/dashboard'],['calendar','/admin/calendar'],['booking','/admin/bookings'],['customer','/admin/customers'],['food','/admin/services/food'],['catering','/admin/services/food'],['decoration','/admin/services/decoration'],['lighting','/admin/services/lighting'],['sound','/admin/services/sound'],['pricing','/admin/services/pricing'],['quotation','/admin/quotations'],['payment','/admin/payments'],['report','/admin/reports'],['setting','/admin/reports']];
    const target = adminMatches.find(([key]) => source.includes(key))?.[1];
    if (target) return target;
  }
  const matches = [
    ['instructions','/customer/instructions'],
    ['homepage','/'], ['home','/'],
    ['planning mode','/customer/planning-mode'], ['planningmode','/customer/planning-mode'],
    ['registration','/customer/register'], ['register','/customer/register'], ['sign up','/customer/register'],
    ['forgot','/customer/password'], ['reset password','/customer/password'], ['login','/customer/login'], ['sign in','/customer/login'],
    ['dashboard','/customer/dashboard'], ['event category','/customer/event/category'], ['category','/customer/event/category'],
    ['event details','/customer/event/details'], ['venue details','/customer/event/venue'],
    ['service selection','/customer/services'], ['food','/customer/services/food'], ['catering','/customer/services/food'],
    ['decoration','/customer/services/decoration'], ['lighting','/customer/services/lighting'], ['sound','/customer/services/sound'],
    ['ai assistant','/customer/ai-planner'], ['ai planner','/customer/ai-planner'], ['ai summary','/customer/ai-summary'],
    ['budget','/customer/budget'], ['booking review','/customer/booking/review'], ['confirmation','/customer/booking/confirmation'],
    ['quotation','/customer/quotation'], ['payment receipt','/customer/payment/receipt'], ['payment','/customer/payment'],
    ['booking history','/customer/bookings'], ['bookings','/customer/bookings'], ['profile','/customer/profile'], ['notifications','/customer/profile'],
    ['admin dashboard','/admin/dashboard'], ['calendar','/admin/calendar'], ['customers','/admin/customers'], ['customer management','/admin/customers'],
    ['booking management','/admin/bookings'], ['quotations','/admin/quotations'], ['payments','/admin/payments'], ['reports','/admin/reports'],
    ['services pricing','/admin/services/pricing'], ['pricing','/admin/services/pricing'],
  ];
  return matches.find(([key]) => source.includes(key))?.[1];
}

function fieldStorageKey(screen, field) {
  const fieldIdentity = `${field.name || ''} ${field.id || ''} ${field.placeholder || ''}`.toLowerCase();
  if (field.type === 'password' || /card|cvv|upi/.test(fieldIdentity)) return null;
  const planner = !screen.id.includes('admin') && /planning|event_|service_selection|customization|summary|budget|booking_review/.test(screen.id);
  const fieldId = field.name || field.id || field.placeholder || field.type;
  return `${planner ? 'planner' : screen.group.toLowerCase() + ':' + screen.id}:${fieldId}`;
}

const sampleDataScreenIds = new Set([
  'evenexa_customer_dashboard',
  'evenexa_booking_history',
  'evenexa_booking_review',
  'evenexa_booking_request_confirmation',
  'evenexa_admin_dashboard',
  'evenexa_admin_calendar',
  'evenexa_admin_booking_management',
  'evenexa_admin_customer_management',
  'evenexa_admin_quotation_display',
  'evenexa_admin_quotations_management',
  'evenexa_admin_payments_management',
  'evenexa_admin_reports_settings',
  'evenexa_payment',
  'evenexa_payment_receipt',
]);

function attachSampleNotice(doc, screenId) {
  if (screenId === 'evenexa_homepage' || screenId === 'evenexa_customer_instructions') return;
  const notice = doc.createElement('aside');
  notice.className = 'demo-sample-notice';
  notice.setAttribute('role', 'note');
  const label = doc.createElement('strong');
  label.textContent = sampleDataScreenIds.has(screenId) ? 'SAMPLE DATA' : 'LOCAL PREVIEW';
  const message = doc.createElement('span');
  message.textContent = sampleDataScreenIds.has(screenId)
    ? 'Fictional records only. No real customer records or payments are used or processed.'
    : 'Form selections are saved in this browser only. No live service or payment is connected.';
  notice.append(label, message);
  const header = doc.body.querySelector('header');
  if (header) header.after(notice);
  else doc.body.prepend(notice);
}

function parseTemplate(raw, screenId) {
  if (!raw) return { html: '<main class="min-h-screen grid place-items-center p-8"><p>Screen template is missing.</p></main>', css: '', title: 'EveNexa' };
  const doc = new DOMParser().parseFromString(raw, 'text/html');
  const title = doc.title || 'EveNexa';
  const css = Array.from(doc.querySelectorAll('style')).map((style) => style.textContent).join('\n');
  doc.querySelectorAll('script, link[rel="stylesheet"]').forEach((node) => node.remove());
  doc.querySelectorAll('*').forEach((node) => {
    Array.from(node.attributes).filter((attribute) => /^on/i.test(attribute.name)).forEach((attribute) => node.removeAttribute(attribute.name));
  });
  doc.querySelectorAll('img').forEach((image) => {
    const description = (screenId === 'evenexa_homepage'
      ? image.alt || ''
      : `${image.alt || ''} ${image.closest('section')?.textContent || ''}`).toLowerCase();
    if (screenId === 'evenexa_homepage') {
      const kind = /wedding catering|catering buffet|biryani|food/.test(description) ? 'food'
        : /stage decoration|decoration|floral/.test(description) ? 'decoration'
          : /lighting|fairy light|uplighting/.test(description) ? 'lighting'
            : /speaker|sound|audio|microphone/.test(description) ? 'sound'
              : /luxury indian wedding|mandap|wedding reception/.test(description) ? 'celebration' : '';
      const photoUrls = {
        celebration: 'https://images.pexels.com/photos/169198/pexels-photo-169198.jpeg?auto=compress&cs=tinysrgb&w=1600',
        food: 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=1200',
        decoration: 'https://images.pexels.com/photos/265856/pexels-photo-265856.jpeg?auto=compress&cs=tinysrgb&w=1200',
        lighting: 'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=1200',
        sound: 'https://images.pexels.com/photos/164829/pexels-photo-164829.jpeg?auto=compress&cs=tinysrgb&w=1200',
      };
      if (kind) {
        image.setAttribute('src', photoUrls[kind]);
        image.dataset.fallbackSrc = `/images/evenexa-${kind}.svg`;
        if (kind === 'celebration') {
          image.loading = 'eager';
          image.fetchPriority = 'high';
        }
      }
    } else if (/^https?:/i.test(image.getAttribute('src') || '')) {
      const kind = /food|cater|dish|menu|paneer|biryani|sadya|dessert/.test(description) ? 'food'
        : /sound|speaker|audio|music|microphone/.test(description) ? 'sound'
          : /light|uplight|beam|fairy/.test(description) ? 'lighting'
            : /decor|floral|mandap|stage/.test(description) ? 'decoration' : 'celebration';
      image.setAttribute('src', `/images/evenexa-${kind}.svg`);
    }
    image.loading = 'lazy';
    image.decoding = 'async';
    if (!image.alt) image.alt = 'EveNexa celebration service';
  });
  if (screenId === 'evenexa_homepage') {
    const headerRow = doc.querySelector('header > div');
    const brand = headerRow?.querySelector('a[href="#top"]');
    const desktopActions = Array.from(headerRow?.children || []).find((child) => child.classList.contains('md:flex'));
    if (desktopActions) {
      desktopActions.querySelector('a[href="#login"]')?.remove();
      if (!desktopActions.querySelector('#homepageAuth')) {
        const login = doc.createElement('a');
        login.id = 'homepageAuth';
        login.href = '/customer/login';
        login.className = 'homepage-login-link';
        login.textContent = 'Login';
        desktopActions.insertBefore(login, desktopActions.firstChild);
      }
      if (!desktopActions.querySelector('#homepageDashboard')) {
        const dashboard = doc.createElement('a');
        dashboard.id = 'homepageDashboard';
        dashboard.href = '/customer/dashboard';
        dashboard.className = 'homepage-login-link';
        dashboard.textContent = 'Dashboard';
        dashboard.hidden = true;
        desktopActions.querySelector('#homepageAuth')?.after(dashboard);
      }
    }
    const nav = doc.querySelector('header nav');
    if (nav && !Array.from(nav.querySelectorAll('a')).some((link) => /instructions/i.test(link.textContent))) {
      const link = doc.createElement('a');
      link.href = '/customer/instructions';
      link.textContent = 'Instructions';
      link.className = 'font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change ease-state-change';
      nav.append(link);
    }
    const mobileNav = doc.querySelector('#mobileMenu > div');
    if (mobileNav && !Array.from(mobileNav.querySelectorAll('a')).some((link) => /instructions/i.test(link.textContent))) {
      const link = doc.createElement('a');
      link.href = '/customer/instructions';
      link.textContent = 'Instructions';
      link.className = 'font-label text-label-lg text-on-surface-variant';
      mobileNav.insertBefore(link, mobileNav.querySelector('.pt-gutter-sm'));
    }
  }
  attachSampleNotice(doc, screenId);
  let html = doc.body.innerHTML;
  html = html.replace(/\b30%\b/g, '20%');
  html = html.replace(/Warm profile spots, DMX dimmer console, and soft diffused wash for crisp photography\./gi,
    'Warm profile spots, a DMX dimmer console, and a soft diffused wash for clear visibility across the celebration.');
  return { html, css, title };
}

function statusClasses(status) {
  if (status === 'Approved' || status === 'Confirmed' || status === 'Successful') return ['bg-success-container', 'text-on-success-container'];
  if (status === 'Rejected' || status === 'Failed') return ['bg-error-container', 'text-on-error-container'];
  if (status === 'Sent') return ['bg-soft-cream', 'border', 'border-champagne-gold', 'text-primary'];
  return ['bg-warning-container', 'text-on-warning-container'];
}

function updateStatusBadge(badge, status) {
  if (!badge) return;
  badge.textContent = status;
  badge.classList.remove(
    'bg-success-container', 'text-on-success-container', 'bg-error-container', 'text-on-error-container',
    'bg-warning-container', 'text-on-warning-container', 'bg-soft-cream', 'border', 'border-champagne-gold', 'text-primary',
  );
  badge.classList.add(...statusClasses(status));
}

function filterRows(root, query = '', selectedStatus = '') {
  const search = query.trim().toLowerCase();
  const status = selectedStatus.trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const normalizedStatus = status === 'all' || status === 'all statuses' ? '' : status.replace(/\s+review$/, '');
  root.querySelectorAll('tbody tr, [data-filterable]').forEach((row) => {
    const rowStatus = (row.dataset.status || row.querySelector('td:last-child')?.textContent || row.textContent)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
    const matchesSearch = !search || row.textContent.toLowerCase().includes(search);
    const matchesStatus = !normalizedStatus || rowStatus.includes(normalizedStatus);
    row.hidden = !(matchesSearch && matchesStatus);
  });
}

function setFilterButtonState(root, selector, selectedButton) {
  root.querySelectorAll(selector).forEach((button) => {
    button.classList.remove('bg-champagne-gold', 'text-charcoal', 'bg-soft-cream', 'text-on-surface-variant');
    button.classList.add(...(button === selectedButton
      ? ['bg-champagne-gold', 'text-charcoal']
      : ['bg-soft-cream', 'text-on-surface-variant']));
    button.setAttribute('aria-pressed', String(button === selectedButton));
  });
}

function applyBookingStatus(root, status) {
  updateStatusBadge(root.querySelector('#bookingActionStatus'), status);
  const row = root.querySelector('tbody tr.bg-soft-cream') || root.querySelector('tbody tr');
  const rowBadge = row?.querySelector('td:last-child span');
  if (row) row.dataset.status = status;
  updateStatusBadge(rowBadge, status);
}

function formatRupees(amount) {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

function recalculateQuotation(root) {
  const subtotal = ['qFood', 'qDecor', 'qLight', 'qSound'].reduce((sum, id) => {
    return sum + Math.max(0, Number(root.querySelector(`#${id}`)?.value || 0));
  }, 0);
  const gst = subtotal * 0.18;
  const total = subtotal + gst;
  const values = {
    qSub: subtotal,
    qGst: gst,
    qTotal: total,
    qAdv: total * 0.2,
  };
  Object.entries(values).forEach(([id, value]) => {
    const element = root.querySelector(`#${id}`);
    if (element) element.textContent = formatRupees(value);
  });
}

function selectPaymentMethod(root, button) {
  const label = button.textContent.toLowerCase();
  const key = label.includes('qr') ? 'qr' : label.includes('upi') ? 'upi' : label.includes('card') ? 'card' : 'netbanking';
  root.querySelectorAll('.pay-method').forEach((method) => {
    const selected = method === button;
    method.classList.toggle('bg-soft-cream', selected);
    method.classList.toggle('border-champagne-gold', selected);
    method.classList.toggle('bg-surface', !selected);
    method.classList.toggle('border-soft-border', !selected);
    method.setAttribute('aria-pressed', String(selected));
  });
  root.querySelectorAll('.pay-panel').forEach((panel) => panel.classList.toggle('hidden', panel.id !== `panel-${key}`));
  return key;
}

export default function StitchScreen({ screen, navigate, customerSession, onCustomerLogin, onCustomerLogout, onLogin, theme, setTheme }) {
  const rootRef = useRef(null);
  const [toast, setToast] = useState('');
  const [source, setSource] = useState(null);
  useEffect(() => {
    let active = true;
    const loadTemplate = templates[`../../assets/stitch-screens/${screen.id}.html`];
    if (!loadTemplate) {
      setSource(undefined);
      return undefined;
    }
    setSource(null);
    loadTemplate().then((html) => {
      if (active) setSource(html);
    }).catch((error) => {
      console.error(`Unable to load EveNexa screen "${screen.id}".`, error);
      if (active) setSource(undefined);
    });
    return () => { active = false; };
  }, [screen.id]);
  const parsed = useMemo(() => parseTemplate(source, screen.id), [source, screen.id]);

  useEffect(() => {
    document.title = `${parsed.title} | EveNexa`;
    const style = document.createElement('style');
    style.dataset.stitchScreen = screen.id;
    style.textContent = parsed.css;
    document.head.append(style);
    return () => style.remove();
  }, [parsed, screen.id]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || source === null) return undefined;
    const appearanceRoots = [];
    const onImageError = (event) => {
      const image = event.target;
      if (!(image instanceof HTMLImageElement) || image.dataset.fallbackApplied) return;
      image.dataset.fallbackApplied = 'true';
      image.src = image.dataset.fallbackSrc || '/images/evenexa-celebration.svg';
    };
    root.addEventListener('error', onImageError, true);
    if (screen.id === 'evenexa_homepage') {
      const desktopActions = Array.from(root.querySelectorAll('header > div > div')).find((element) => element.className.includes('md:flex'));
      if (desktopActions) {
        const desktopSlot = document.createElement('div');
        desktopSlot.className = 'homepage-appearance-slot';
        desktopActions.append(desktopSlot);
        const desktopRoot = createRoot(desktopSlot);
        desktopRoot.render(<AppearanceControl theme={theme} setTheme={setTheme} />);
        appearanceRoots.push(desktopRoot);
      }
      const mobileMenu = root.querySelector('#mobileMenu > div');
      if (mobileMenu) {
        const mobileSlot = document.createElement('div');
        mobileSlot.className = 'homepage-appearance-slot homepage-appearance-slot--mobile';
        const mobileActions = mobileMenu.querySelector('.pt-gutter-sm');
        mobileActions?.append(mobileSlot);
        if (mobileSlot.parentElement) {
          const mobileRoot = createRoot(mobileSlot);
          mobileRoot.render(<AppearanceControl theme={theme} setTheme={setTheme} />);
          appearanceRoots.push(mobileRoot);
        }
      }
      const desktopLogin = root.querySelector('#homepageAuth');
      const desktopDashboard = root.querySelector('#homepageDashboard');
      root.querySelectorAll('#mobileMenu a[href="#login"], #mobileMenu a[href="/customer/login"], #mobileMenu a[href="/customer/profile"]').forEach((link) => {
        if (customerSession) {
          link.href = '/customer/profile';
          link.textContent = customerSession.name || 'My Profile';
          const actions = link.parentElement;
          if (actions && !actions.querySelector('[data-customer-logout]')) {
            const logout = document.createElement('button');
            logout.type = 'button';
            logout.dataset.customerLogout = 'true';
            logout.className = 'font-label text-label-lg text-on-surface px-gutter-md py-2';
            logout.textContent = 'Logout';
            actions.insertBefore(logout, link.nextSibling);
          }
        } else {
          link.href = '/customer/login';
          link.textContent = 'Login';
        }
      });
      if (desktopLogin) {
        desktopLogin.href = customerSession ? '/customer/profile' : '/customer/login';
        desktopLogin.textContent = customerSession?.name || (customerSession ? 'My Profile' : 'Login');
        const nextLogout = desktopLogin.parentElement?.querySelector('[data-customer-logout]');
        if (customerSession && !nextLogout) {
          const logout = document.createElement('button');
          logout.type = 'button';
          logout.dataset.customerLogout = 'true';
          logout.className = 'homepage-login-link homepage-logout-link';
          logout.textContent = 'Logout';
          desktopLogin.after(logout);
        } else if (!customerSession) {
          nextLogout?.remove();
        }
        if (desktopDashboard) desktopDashboard.hidden = !customerSession;
      }
      if (!customerSession) root.querySelectorAll('[data-customer-logout]').forEach((button) => button.remove());
    }
    const saved = JSON.parse(localStorage.getItem('evenexa-demo-fields') || '{}');
    root.querySelectorAll('input,select,textarea').forEach((field) => {
      const key = fieldStorageKey(screen, field);
      if (key && Object.hasOwn(saved, key)) {
        if (field.type === 'checkbox' || field.type === 'radio') field.checked = Boolean(saved[key]);
        else field.value = saved[key];
      }
    });
    const demoState = JSON.parse(localStorage.getItem('evenexa-demo-state') || '{}');
    const bookingStatus = demoState.bookingStatus;
    if (screen.id === 'evenexa_admin_booking_management' && bookingStatus) applyBookingStatus(root, bookingStatus);
    if (screen.id === 'evenexa_payment' && demoState.paymentMethod) {
      const methodButton = Array.from(root.querySelectorAll('.pay-method')).find((button) => {
        const label = button.textContent.toLowerCase();
        const key = label.includes('qr') ? 'qr' : label.includes('upi') ? 'upi' : label.includes('card') ? 'card' : 'netbanking';
        return key === demoState.paymentMethod;
      });
      if (methodButton) selectPaymentMethod(root, methodButton);
    }
    if (screen.id === 'evenexa_admin_quotations_management') recalculateQuotation(root);
    const showToast = (message) => {
      setToast(message);
      window.clearTimeout(showToast.timer);
      showToast.timer = window.setTimeout(() => setToast(''), 2600);
    };
    const saveField = (field) => {
      const key = fieldStorageKey(screen, field);
      if (!key) return;
      const fields = JSON.parse(localStorage.getItem('evenexa-demo-fields') || '{}');
      fields[key] = field.type === 'checkbox' || field.type === 'radio' ? field.checked : field.value;
      localStorage.setItem('evenexa-demo-fields', JSON.stringify(fields));
    };
    const onInput = (event) => {
      const field = event.target.closest('input,select,textarea');
      if (!field) return;
      saveField(field);
      if (field.type === 'number' && screen.id.includes('food_catering_customization')) {
        const guestValue = Number(field.value || 0);
        if (guestValue > 0) showToast(`Sample food estimate: ₹${(guestValue * 850).toLocaleString('en-IN')} at ₹850 per guest.`);
      }
      if (field.type === 'search' || /search/i.test(field.placeholder || '')) {
        const statusFilter = root.querySelector('select[aria-label*="filter" i]')?.value || '';
        filterRows(root, field.value, statusFilter);
      }
      if (field.tagName === 'SELECT' && /filter/i.test(field.getAttribute('aria-label') || '')) {
        const searchField = root.querySelector('input[type="search"], input[placeholder*="search" i]');
        filterRows(root, searchField?.value || '', field.value);
      }
      if (screen.id === 'evenexa_admin_quotations_management' && /^q(Food|Decor|Light|Sound)$/.test(field.id)) {
        recalculateQuotation(root);
      }
    };
    const onSubmit = (event) => {
      if (!(event.target instanceof HTMLFormElement)) return;
      event.preventDefault();
      if (!event.target.checkValidity()) {
        event.target.reportValidity();
        return;
      }
      if (screen.id.includes('admin_login') || screen.id.includes('customer_login')) {
        const isAdmin = screen.group === 'Admin';
        const fieldValue = (selector) => event.target.querySelector(selector)?.value?.trim() || '';
        if (isAdmin) {
          const email = fieldValue('input[type="email"]') || fieldValue('input');
          onLogin?.({ email, name: email.split('@')[0] || 'Admin' });
        } else {
          const email = fieldValue('input[type="email"]') || fieldValue('#identifier') || fieldValue('input');
          let storedProfile = null;
          try { storedProfile = JSON.parse(localStorage.getItem('evenexa-customer-profile') || 'null'); } catch { storedProfile = null; }
          const name = storedProfile?.email?.toLowerCase() === email.toLowerCase()
            ? storedProfile.name
            : (email.split('@')[0] || 'Customer').replace(/[._-]+/g, ' ');
          onCustomerLogin?.({ email, name });
        }
        showToast('Local preview session started. Credentials were not verified; this is not secure authentication.');
        window.setTimeout(() => navigate(isAdmin ? '/admin/dashboard' : '/customer/dashboard'), 800);
        return;
      }
      if (screen.id === 'evenexa_customer_registration') {
        const password = event.target.querySelector('#password')?.value;
        const confirmation = event.target.querySelector('#confirmPassword')?.value;
        if (password !== confirmation) {
          showToast('The passwords do not match. Please check both password fields.');
          return;
        }
        const name = event.target.querySelector('input[name*="name" i], input[id*="name" i]')?.value?.trim() || 'Customer';
        const email = event.target.querySelector('input[type="email"]')?.value?.trim() || '';
        localStorage.setItem('evenexa-customer-profile', JSON.stringify({ name, email }));
        showToast('Profile saved in this browser. Sign in to continue; no password was sent to a server.');
        window.setTimeout(() => navigate('/customer/login'), 800);
        return;
      }
      if (screen.id === 'evenexa_customer_profile_notifications') {
        const profile = {};
        event.target.querySelectorAll('input,select,textarea').forEach((field) => {
          if (field.type === 'password' || !field.id) return;
          profile[field.id] = field.type === 'checkbox' ? field.checked : field.value;
        });
        const name = profile.profName || customerSession?.name || 'Customer';
        const email = profile.profEmail || customerSession?.email || '';
        localStorage.setItem('evenexa-customer-profile', JSON.stringify({ ...profile, name, email }));
        onCustomerLogin?.({ ...customerSession, name, email });
        showToast('Profile and notification preferences saved in this browser.');
        return;
      }
      if (screen.id.includes('forgot')) {
        showToast('Password reset requires a connected account service and is unavailable in this frontend preview.');
        return;
      }
      if (screen.id === 'evenexa_payment') {
        showToast('Payment is not processed in this frontend preview. No payment or receipt was created.');
        return;
      }
      const label = screen.id.includes('registration') ? 'Registration' : screen.id.includes('forgot') ? 'Password reset' : 'Form';
      showToast(`${label} saved locally where applicable. No server request was made.`);
    };
    const onClick = (event) => {
      const anchor = event.target.closest('a[href]');
      if (anchor && root.contains(anchor)) {
        const href = anchor.getAttribute('href') || '';
        if (screen.id === 'evenexa_payment' && /receipt|complete|pay/i.test(`${href} ${anchor.textContent}`)) {
          event.preventDefault();
          showToast('Payment is not processed in this frontend preview. No payment or receipt was created.');
          return;
        }
        if (href.startsWith('#')) {
          const id = href.slice(1);
          const target = id && root.querySelector(`#${CSS.escape(id)}`);
          if (target) { event.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
          else {
            const route = targetFromHref(href, anchor.textContent.trim(), screen.group);
            if (route) { event.preventDefault(); navigate(route); }
            else if (id === 'login') { event.preventDefault(); navigate(screen.group === 'Admin' ? '/admin/login' : '/customer/login'); }
          }
          return;
        }
        if (!/^(https?:|mailto:|tel:|javascript:)/i.test(href)) {
          event.preventDefault();
          const label = anchor.textContent.trim();
          navigate(targetFromHref(href, label, screen.group) || nextPlanningPath(screen.id));
          return;
        }
      }
      const button = event.target.closest('button');
      if (!button || !root.contains(button)) return;
      if (button.id === 'mobileMenuToggle') {
        const mobileMenu = root.querySelector('#mobileMenu');
        const isOpen = button.getAttribute('aria-expanded') === 'true';
        button.setAttribute('aria-expanded', String(!isOpen));
        button.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
        mobileMenu?.classList.toggle('hidden', isOpen);
        return;
      }
      if (button.hasAttribute('data-customer-logout')) {
        onCustomerLogout?.();
        return;
      }
      if (/visibility/i.test(button.textContent) || button.getAttribute('aria-label')?.toLowerCase().includes('password')) {
        const input = button.parentElement?.querySelector('input[type="password"], input[type="text"]');
        if (input) { input.type = input.type === 'password' ? 'text' : 'password'; showToast(input.type === 'text' ? 'Password is visible.' : 'Password is hidden.'); return; }
      }
      const label = button.textContent.trim().toLowerCase();
      if (screen.id === 'evenexa_planning_mode_selection' && /manual|start|choose|select|ai planning/.test(label)) {
        navigate('/customer/event/category');
        return;
      }
      if (screen.id === 'evenexa_payment' && !button.classList.contains('pay-method')) {
        showToast('Payment is not processed in this frontend preview. No payment or receipt was created.');
        return;
      }
      if (button.classList.contains('pay-method')) {
        const paymentMethod = selectPaymentMethod(root, button);
        const state = JSON.parse(localStorage.getItem('evenexa-demo-state') || '{}');
        state.paymentMethod = paymentMethod;
        localStorage.setItem('evenexa-demo-state', JSON.stringify(state));
        showToast('Payment option selected for preview only. No payment will be processed.');
        return;
      }
      if (button.classList.contains('q-filter') || button.classList.contains('pay-filter')) {
        const selector = button.classList.contains('q-filter') ? '.q-filter' : '.pay-filter';
        const status = label === 'all' ? '' : button.textContent.trim();
        setFilterButtonState(root, selector, button);
        filterRows(root, '', status);
        return;
      }
      if (screen.id === 'evenexa_admin_booking_management' && ['approve', 'request changes', 'reject'].includes(label)) {
        const status = label === 'approve' ? 'Approved' : label === 'reject' ? 'Rejected' : 'Changes Requested';
        applyBookingStatus(root, status);
        const state = JSON.parse(localStorage.getItem('evenexa-demo-state') || '{}');
        state.bookingStatus = status;
        localStorage.setItem('evenexa-demo-state', JSON.stringify(state));
        showToast(`Sample booking status changed to ${status}.`);
        return;
      }
      if (screen.id === 'evenexa_admin_quotation_display' && label.includes('approve')) {
        const state = JSON.parse(localStorage.getItem('evenexa-demo-state') || '{}');
        state.quotationApproved = true;
        localStorage.setItem('evenexa-demo-state', JSON.stringify(state));
        showToast('Sample quotation approval saved in this browser. Payment is not processed here.');
        window.setTimeout(() => navigate('/customer/payment'), 500);
        return;
      }
      if (screen.id === 'evenexa_booking_review' && /(submit|confirm).*(request|booking)/.test(label)) {
        const terms = root.querySelector('#reviewTerms');
        if (terms && !terms.checked) {
          root.querySelector('#reviewError')?.classList.remove('hidden');
          showToast('Please accept the booking request terms before continuing.');
          return;
        }
        const bookings = JSON.parse(localStorage.getItem('evenexa-sample-bookings') || '[]');
        bookings.push({ id: `ENX-${Date.now()}`, requestedAt: new Date().toISOString(), status: 'Request submitted', sample: true });
        localStorage.setItem('evenexa-sample-bookings', JSON.stringify(bookings));
        navigate('/customer/booking/confirmation');
        return;
      }
      if (screen.id === 'evenexa_customer_login' && /continue with google/i.test(label)) {
        showToast('Google sign-in is unavailable in this preview; no account or external service was contacted.');
        return;
      }
      if (screen.id === 'evenexa_admin_quotations_management' && label.includes('create quotation')) {
        root.querySelector('#quote-editor')?.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      if (screen.id === 'evenexa_admin_quotations_management' && label.includes('send revised quotation')) {
        showToast('Sample revised quotation prepared. Nothing was sent to a customer.');
        return;
      }
      if (screen.id === 'evenexa_admin_quotation_display' && label.includes('send change request')) {
        showToast('Sample change request saved in this browser only.');
        return;
      }
      if (screen.id === 'evenexa_admin_quotation_display' && label.includes('request changes')) {
        root.querySelector('#changeBox')?.classList.toggle('hidden');
        return;
      }
      const workflowScreen = planningSteps.includes(screen.id) || [
        'evenexa_ai_planning_assistant', 'evenexa_ai_planning_summary', 'evenexa_shared_budget_summary',
        'evenexa_booking_review', 'evenexa_booking_request_confirmation',
      ].includes(screen.id);
      if (workflowScreen && /(continue|next|save and continue|review booking|submit request|confirm request|proceed)/.test(label)) {
        navigate(nextPlanningPath(screen.id)); return;
      }
      if (/ai|suggest|recommend|generate/.test(label) || screen.id.includes('ai_planning_assistant')) {
        showToast('Sample planning suggestions are ready. Review and edit each service before continuing.'); return;
      }
      if (button.getAttribute('aria-pressed') !== null) {
        button.setAttribute('aria-pressed', button.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        button.classList.toggle('ring-2');
      }
      showToast('Selection saved in this browser.');
    };
    root.addEventListener('input', onInput);
    root.addEventListener('change', onInput);
    root.addEventListener('submit', onSubmit);
    root.addEventListener('click', onClick);
    return () => {
      root.removeEventListener('error', onImageError, true);
      root.removeEventListener('input', onInput);
      root.removeEventListener('change', onInput);
      root.removeEventListener('submit', onSubmit);
      root.removeEventListener('click', onClick);
      if (screen.id === 'evenexa_homepage') {
        appearanceRoots.forEach((appearanceRoot) => appearanceRoot.unmount());
        root.querySelectorAll('.homepage-appearance-slot').forEach((slot) => slot.remove());
      }
    };
  }, [screen, source, navigate, customerSession, onCustomerLogin, onCustomerLogout, onLogin, theme, setTheme]);

  return <>
    {source === null
      ? <div className="screen-loading" role="status">Loading EveNexa screen…</div>
      : <div ref={rootRef} className="stitch-template" dangerouslySetInnerHTML={{ __html: parsed.html }} />}
    {toast && <div className="demo-toast" role="status">{toast}</div>}
  </>;
}

