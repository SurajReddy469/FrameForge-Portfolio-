import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-700.css';
import './styles.css';
import { Provider, Header, Footer, Empty } from './core';
import Home from './Home';
import { Directory, DoctorProfile, Departments } from './Doctors';
import Auth, { Protected } from './Auth';
import Booking from './Booking';
const Dashboard = React.lazy(() => import('./Dashboard'));
function App() {
  return (
    <BrowserRouter>
      <Provider>
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/doctors" element={<Directory />} />
          <Route path="/doctors/:id" element={<DoctorProfile />} />
          <Route path="/departments" element={<Departments />} />
          <Route path="/book" element={<Booking />} />
          {['login', 'register', 'forgot', 'reset'].map((mode) => (
            <Route path={'/' + mode} element={<Auth key={mode} mode={mode} />} key={mode} />
          ))}
          <Route
            path="/dashboard/:section?"
            element={
              <Protected>
                <React.Suspense
                  fallback={
                    <div className="wrap page" role="status">
                      Loading dashboard…
                    </div>
                  }
                >
                  <Dashboard />
                </React.Suspense>
              </Protected>
            }
          />
          <Route
            path="*"
            element={
              <main id="main" className="wrap page">
                <Empty title="Page not found">
                  <Link to="/">Return to CareBridge</Link>
                </Empty>
              </main>
            }
          />
        </Routes>
        <Footer />
      </Provider>
    </BrowserRouter>
  );
}
createRoot(document.getElementById('root')).render(<App />);
