import { Routes, Route, Link } from 'react-router-dom';
import { Home as HomeIcon, Image as ImageIcon, LayoutGrid, Zap } from 'lucide-react';
import Home from './pages/Home';
import UploadPage from './pages/UploadPage';

function App() {
  return (
    <>
      <nav className="navbar">
        <Link to="/" className="nav-brand">
          <div className="brand-icon">
            <Zap size={18} color="white" fill="white" />
          </div>
          PixelForge
        </Link>
        
        <div className="nav-center">
          <Link to="/" className="nav-link active">
            <HomeIcon size={14} /> Home
          </Link>
          <Link to="/editor" className="nav-link">
            <ImageIcon size={14} /> Editor
          </Link>
          <Link to="/" className="nav-link">
            <LayoutGrid size={14} /> Dashboard
          </Link>
        </div>

        <div className="nav-right">
          <Link to="/" className="nav-login">LOGIN</Link>
          <button className="btn-primary">INITIALIZE</button>
        </div>
      </nav>

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/editor" element={<UploadPage />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
