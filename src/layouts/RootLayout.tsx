import { Outlet } from 'react-router-dom';
import Footer from '../components/Footer/Footer';
import IncomingCallModal from '../components/IncomingCallModal';

export default function RootLayout() {
  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      <main style={{ marginBottom: '96px' }}>
        <Outlet />
      </main>
      <IncomingCallModal />
      <Footer />
    </div>
  );
}
