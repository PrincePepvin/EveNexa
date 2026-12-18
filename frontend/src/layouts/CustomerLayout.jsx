import AppearanceControl from '../components/common/AppearanceControl.jsx';

const links = [
  ['Home', '/'],
  ['Services', '/#services'],
  ['How It Works', '/#how-it-works'],
  ['AI Planner', '/customer/ai-planner'],
  ['Stories', '/#testimonials'],
  ['Instructions', '/customer/instructions'],
];

export default function CustomerLayout({ children, screen, navigate, customer, onLogout, theme, setTheme }) {
  if (screen.id === 'evenexa_homepage') return <div data-layout="customer">{children}</div>;
  return <div data-layout="customer">
    <header className="site-header">
      <a className="site-brand" href="/" onClick={(event) => { event.preventDefault(); navigate('/'); }}>
        <span className="site-brand__mark" aria-hidden="true">✦</span><span>EveNexa</span>
      </a>
      <nav className="site-nav" aria-label="Customer navigation">
        {links.map(([label, href]) => <a key={label} href={href} onClick={(event) => {
          event.preventDefault();
          navigate(href);
        }}>{label}</a>)}
      </nav>
      <div className="site-account">
        {customer ? <>
          <button type="button" className="nav-action nav-action--quiet" onClick={() => navigate('/customer/dashboard')}>Dashboard</button>
          <button type="button" className="profile-link" onClick={() => navigate('/customer/profile')} aria-label={`Open ${customer.name || 'customer'} profile`}>
            <span className="profile-avatar" aria-hidden="true">{(customer.name || customer.email || 'C').charAt(0).toUpperCase()}</span>
            <span>{customer.name || 'My Profile'}</span>
          </button>
          <button type="button" className="nav-action nav-action--quiet" onClick={onLogout}>Logout</button>
        </> : <button type="button" className="nav-action" onClick={() => navigate('/customer/login')}>Login</button>}
        <AppearanceControl theme={theme} setTheme={setTheme} />
      </div>
    </header>
    {children}
  </div>;
}
