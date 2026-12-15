import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { SortingPage } from './pages/SortingPage';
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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}

export default App;
