import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from '@/components/Layout';
import LoadingScreen from '@/components/LoadingScreen';
import Placeholder from '@/components/Placeholder';
import { placeholderFor } from '@/content/subdomains';
import Home from './pages/Home';
import About from './pages/About';
import Youth from './pages/Youth';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';

export const AppRoutes = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/youth" element={<Youth />} />
      <Route path="/give" element={<Navigate to="/" replace />} />
      <Route path="/donate" element={<Navigate to="/" replace />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>
);

const App = () => {
  const placeholder = placeholderFor(window.location.hostname);
  if (placeholder) return <Placeholder {...placeholder} />;

  return (
    <BrowserRouter>
      <LoadingScreen />
      <AppRoutes />
    </BrowserRouter>
  );
};

export default App;
