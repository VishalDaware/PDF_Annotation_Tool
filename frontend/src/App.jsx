import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import UploadPage from "./pages/UploadPage.jsx";
import MappingPage from "./pages/MappingPage.jsx";
import ReviewPage from "./pages/ReviewPage.jsx";
import "./App.css";

function App() {
  return (
    <Router>
      <div className="app-container">
        {/* Top Navbar */}
        <header className="app-header">
          <Link to="/" className="app-logo">
            PDF Annotation Tool
          </Link>
          <nav className="app-nav">
            <Link to="/">Upload</Link>
            <Link to="/mapping/sample">Mapping</Link>
            <Link to="/review/1">Review</Link>
          </nav>
        </header>

        {/* Main Content */}
        <main className="app-content">
          <Routes>
            <Route path="/" element={<UploadPage />} />
            <Route path="/mapping/:fileId" element={<MappingPage />} />
            <Route path="/review/:processId" element={<ReviewPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
