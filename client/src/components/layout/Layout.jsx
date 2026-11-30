import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

// Page frame: navbar on top, footer at the bottom, current page in between.
// min-h-screen + flex-1 keeps the footer at the bottom on short pages.
function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="container flex-1 py-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default Layout;
