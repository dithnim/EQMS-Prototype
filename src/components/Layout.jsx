import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div class="bg-background text-on-background min-h-screen flex">
      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div 
          onClick={toggleSidebar} 
          className="fixed inset-0 bg-on-background/50 z-40 md:hidden transition-opacity duration-300"
        />
      )}

      {/* Sidebar Component */}
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      {/* Main Content Layout Shell */}
      <div className="flex-1 flex flex-col min-h-screen md:ml-[260px]">
        {/* TopBar Utility Bar */}
        <TopBar toggleSidebar={toggleSidebar} />

        {/* Viewport content */}
        <main className="flex-1 mt-16 p-margin_mobile md:p-margin_desktop min-h-[calc(100vh-64px)] bg-surface-container-low/20">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
