// TEMPORARY placeholder page for the not-yet-built Help/support center.
// Public page (no login required), same as About/Privacy/Terms/Contact --
// purely static aside from the shared NavBar/Footer, no data fetching, no
// forms, no backend logic. Delete this file, its route in App.jsx, and the
// Help link in ContactPage.jsx once real help content ships.
import NavBar from '../components/nav/NavBar';
import Footer from '../components/shared/Footer';

function HelpPlaceholderPage() {
  return (
    <div className="app-shell">
      <NavBar />
      <main>
        <section className="section">
          <div className="section-header">
            <span className="section-label">Coming Soon</span>
            <h2>Help</h2>
          </div>

          <div className="disclaimer-box notice-box">
            <h3>Coming soon</h3>
            <p>
              A full help center -- guides, FAQs, and support articles -- is on the way. In the meantime, email{' '}
              <a href="mailto:hello@lawscribe.app">hello@lawscribe.app</a> and we'll help directly.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default HelpPlaceholderPage;
