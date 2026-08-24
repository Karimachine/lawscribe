// TEMPORARY placeholder page for the not-yet-built Contracts feature
// (document lifecycle / contract management). Purely static aside from the
// auth check and shared Footer -- no data fetching, no forms, no backend
// logic. Delete this file, its route in App.jsx, and its nav entry in
// AppShell.jsx once the real Contracts feature is built.
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../api/supabaseClient';
import Footer from '../components/shared/Footer';

function ContractsPlaceholderPage() {
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Same visibility rule as every other authenticated page (/app,
  // /app/clients, /app/keys, /app/billing, /app/team): signed-in users
  // only. No plan/tier check -- there's no real feature behind this yet,
  // so there's nothing to gate by subscription.
  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (!data?.session) {
        navigate('/login');
      } else {
        setCheckingAuth(false);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate('/login');
      }
    });

    return () => {
      active = false;
      authListener?.subscription?.unsubscribe();
    };
  }, [navigate]);

  const closeMobileNav = () => setMobileNavOpen(false);

  if (checkingAuth) {
    return null;
  }

  return (
    <div className="app-shell">
      <nav className="nav">
        <Link to="/app" className="nav-logo" onClick={closeMobileNav}>
          Law<span>Scribe</span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileNavOpen}
          onClick={() => setMobileNavOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        <div className={`nav-links ${mobileNavOpen ? 'open' : ''}`}>
          <Link to="/app" onClick={closeMobileNav}>
            Dashboard
          </Link>
        </div>
      </nav>

      <main>
        <section className="section">
          <div className="section-header">
            <span className="section-label">Coming Soon</span>
            <h2>Contracts</h2>
          </div>

          <div className="disclaimer-box notice-box">
            <h3>Coming soon</h3>
            <p>
              Contract lifecycle management -- draft, track, and manage contracts alongside your other documents --
              is currently in development. This page is a placeholder and will be replaced when the feature ships.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default ContractsPlaceholderPage;
