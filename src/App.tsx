import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { SortingPage } from './pages/SortingPage';
import { BlackHolesPage } from './pages/BlackHolesPage';
import { WifiPage } from './pages/WifiPage';
import { PlayStationPage } from './pages/PlayStationPage';
import { HeadphonesPage } from './pages/HeadphonesPage';
import { TechSimulationPage } from './pages/TechSimulationPage';
import { CATEGORIES } from './config/site';

export function App() {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          {CATEGORIES.map((cat) => (
            <Route
              key={cat.id}
              path={cat.route}
              element={<CategoryPage categoryId={cat.id} />}
            />
          ))}
          <Route path="/simulations/sorting" element={<SortingPage />} />
          <Route path="/simulations/black-holes" element={<BlackHolesPage />} />
          <Route path="/simulations/wifi" element={<WifiPage />} />
          <Route path="/simulations/playstation" element={<PlayStationPage />} />
          <Route path="/simulations/headphones" element={<HeadphonesPage />} />
          <Route path="/simulations/touchscreen" element={<TechSimulationPage id="touchscreen" />} />
          <Route path="/simulations/oled" element={<TechSimulationPage id="oled" />} />
          <Route path="/simulations/battery" element={<TechSimulationPage id="battery" />} />
          <Route path="/simulations/gps" element={<TechSimulationPage id="gps" />} />
          <Route path="/simulations/fiber-optics" element={<TechSimulationPage id="fiber-optics" />} />
          <Route path="/simulations/wireless-charging" element={<TechSimulationPage id="wireless-charging" />} />
          <Route path="/simulations/camera" element={<TechSimulationPage id="camera" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}

export default App;
