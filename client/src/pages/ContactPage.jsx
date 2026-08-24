import { Link } from 'react-router-dom';
import NavBar from '../components/nav/NavBar';
import Footer from '../components/shared/Footer';

function ContactPage() {
  return (
    <div className="app-shell">
      <NavBar />
      <main>
        <section className="section">
          <div className="section-header">
            <span className="section-label">Contact</span>
            <h2>Get in Touch</h2>
            <p className="section-sub">
              Questions, feedback, or need a hand with your account? Email us at{' '}
              <a href="mailto:hello@lawscribe.app">hello@lawscribe.app</a>, or visit the{' '}
              <Link to="/help">Help</Link> page.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default ContactPage;
