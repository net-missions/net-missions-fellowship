import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { church } from '@/content/church';

const titles: Record<string, string> = {
  '/about': 'About us',
  '/youth': 'Net Youth',
  '/contact': 'Contact us',
};

const Layout = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    const page = titles[pathname];
    document.title = page ? `${page} | ${church.name}` : `${church.name} | ${church.city}`;
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
