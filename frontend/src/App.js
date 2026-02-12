import './App.css';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Navigate } from "react-router-dom";

import Login from './pages/Login';
import Signup from './pages/Signup';
import Chat from './pages/Chat';
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";

function App() {
  return (
      <Router>
          <AuthProvider>
              <AppContent />
          </AuthProvider>
      </Router>
  );
}

function AppContent() {
    return (
        <div>
            <Routes>
                <Route path="/" element={<Navigate to="/login" />} />
                <Route path='/login' element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
            </Routes>
        </div>
    )
}

export default App;