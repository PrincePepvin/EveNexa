import AppearanceControl from '../components/common/AppearanceControl.jsx';

const links = [
  ['Dashboard', '/admin/dashboard'],
  ['Calendar', '/admin/calendar'],
  ['Bookings', '/admin/bookings'],
  ['Customers', '/admin/customers'],
  ['Food & Catering', '/admin/services/food'],
  ['Decoration', '/admin/services/decoration'],
  ['Lighting', '/admin/services/lighting'],
  ['Sound System', '/admin/services/sound'],
  ['Services & Pricing', '/admin/services/pricing'],
  ['Quotations', '/admin/quotations'],
  ['Payments', '/admin/payments'],
  ['Reports & Settings', '/admin/reports'],
];

export default function AdminLayout({ children, screen, navigate, admin, onLogout, theme, setTheme }) {
  return <div data-layout="admin">
    {screen.id !== 'evenexa_admin_login' && <header className="site-header admin-site-header">
      <a className="site-brand" href="/admin/dashboard" onClick={(event) => { event.preventDefault(); navigate('/admin/dashboard'); }}>
        <span className="site-brand__mark" aria-hidden="true">✦</span><span>EveNexa <small>Admin</small></span>
      </a>
      <nav className="site-nav admin-site-nav" aria-label="Admin navigation">
        {links.map(([label, href]) => <a key={label} href={href} onClick={(event) => {
          event.preventDefault();
          navigate(href);
        }}>{label}</a>)}
      </nav>
      <div className="site-account">
        {admin?.email && <span className="admin-identity">{admin.email}</span>}
        <button type="button" className="nav-action nav-action--quiet" onClick={onLogout}>Logout</button>
        <AppearanceControl theme={theme} setTheme={setTheme} />
      </div>
    </header>}
    {children}
  </div>;
}
