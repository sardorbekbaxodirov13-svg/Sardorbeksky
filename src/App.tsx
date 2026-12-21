import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MockModeBanner } from './components/MockModeBanner';
import { HomePage } from './pages/HomePage';
import { SkyCanvasPage } from './pages/SkyCanvasPage';

export function App() {
  return (
    <BrowserRouter>
      <MockModeBanner />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/sky/:slug" element={<SkyCanvasPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
