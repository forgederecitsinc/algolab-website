import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { SortingPage } from './pages/SortingPage';
import { BlackHolesPage } from './pages/BlackHolesPage';
import { WifiPage } from './pages/WifiPage';
import { PlayStationPage } from './pages/PlayStationPage';
import { HeadphonesPage } from './pages/HeadphonesPage';
import { TechSimulationPage } from './pages/TechSimulationPage';
import { SpaceSimulationPage } from './pages/SpaceSimulationPage';
import { MechanicalSimulationPage } from './pages/MechanicalSimulationPage';
import { ChaosPlaygroundPage } from './pages/ChaosPlaygroundPage';
import { ArtLabPage } from './pages/ArtLabPage';
import { Explore3DPage } from './pages/Explore3DPage';
import { UniversePage } from './pages/UniversePage';
import { DailyMissionPage } from './pages/DailyMissionPage';
import { ChallengeZonePage } from './pages/ChallengeZonePage';
import { MyLabPage } from './pages/MyLabPage';
import { CATEGORIES } from './config/site';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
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
          <Route path="/simulations/gravitational-waves" element={<SpaceSimulationPage id="gravitational-waves" />} />
          <Route path="/simulations/orbits" element={<SpaceSimulationPage id="orbits" />} />
          <Route path="/simulations/gravity-assist" element={<SpaceSimulationPage id="gravity-assist" />} />
          <Route path="/simulations/tides" element={<SpaceSimulationPage id="tides" />} />
          <Route path="/simulations/lagrange-points" element={<SpaceSimulationPage id="lagrange-points" />} />
          <Route path="/simulations/pulsars" element={<SpaceSimulationPage id="pulsars" />} />
          <Route path="/simulations/rockets" element={<SpaceSimulationPage id="rockets" />} />
          <Route path="/simulations/planetary-rings" element={<SpaceSimulationPage id="planetary-rings" />} />
          <Route path="/simulations/protoplanetary-disk" element={<SpaceSimulationPage id="protoplanetary-disk" />} />
          <Route path="/simulations/auroras" element={<SpaceSimulationPage id="auroras" />} />
          <Route path="/simulations/exoplanets" element={<SpaceSimulationPage id="exoplanets" />} />
          <Route path="/simulations/solar-sails" element={<SpaceSimulationPage id="solar-sails" />} />
          <Route path="/simulations/supernovae" element={<SpaceSimulationPage id="supernovae" />} />
          <Route path="/simulations/wormholes" element={<SpaceSimulationPage id="wormholes" />} />
          <Route path="/simulations/light-delay" element={<SpaceSimulationPage id="light-delay" />} />
          <Route path="/simulations/escapement" element={<MechanicalSimulationPage id="escapement" />} />
          <Route path="/simulations/engine" element={<MechanicalSimulationPage id="engine" />} />
          <Route path="/simulations/gears" element={<MechanicalSimulationPage id="gears" />} />
          <Route path="/simulations/airfoil" element={<MechanicalSimulationPage id="airfoil" />} />
          <Route path="/simulations/suspension" element={<MechanicalSimulationPage id="suspension" />} />
          <Route path="/simulations/differential" element={<MechanicalSimulationPage id="differential" />} />
          <Route path="/simulations/jet-engine" element={<MechanicalSimulationPage id="jet-engine" />} />
          <Route path="/simulations/3d-lab" element={<Explore3DPage />} />
          <Route path="/universe" element={<UniversePage />} />
          <Route path="/chaos" element={<ChaosPlaygroundPage />} />
          <Route path="/art-lab" element={<ArtLabPage />} />
          <Route path="/daily" element={<DailyMissionPage />} />
          <Route path="/challenges" element={<ChallengeZonePage />} />
          <Route path="/my-lab" element={<MyLabPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
    </MotionConfig>
  );
}

export default App;
