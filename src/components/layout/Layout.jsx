import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import VoiceCommandCenter from '../trading/VoiceCommandCenter';
import ErrorBoundary from '../ui/ErrorBoundary';

const Layout = () => {
  return (
    <div className="flex h-screen w-full bg-transparent text-foreground overflow-hidden">
      <Sidebar />

      <main className="flex-1 flex flex-col min-w-0">
        <Header />

        <div className="flex-1 overflow-auto p-6 scroll-smooth">
          <div className="container mx-auto max-w-7xl">
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </div>
        </div>
        <VoiceCommandCenter />
      </main>
    </div>
  );
};

export default Layout;
