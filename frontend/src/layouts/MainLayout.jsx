import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';

function MainLayout() {
  return (
    <div className="appRoot">
      <Navbar />
      <main className="mainContent">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default MainLayout;
