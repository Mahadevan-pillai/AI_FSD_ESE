import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthContext, AuthProvider } from './context/AuthContext';
import Login from './components/Login';
import Signup from './components/Signup';
import ComplaintRegistrationForm from './components/ComplaintRegistrationForm';
import ComplaintList from './components/ComplaintList';
import { LogOut, Home, List as ListIcon } from 'lucide-react';
import './index.css';

const ProtectedRoute = ({ children }) => {
    const { token } = useContext(AuthContext);
    return token ? children : <Navigate to="/login" />;
};

const Navbar = () => {
    const { token, user, logout } = useContext(AuthContext);
    
    if (!token) return null;

    return (
        <nav className="navbar glass-panel">
            <div className="nav-brand">
                <span className="brand-logo">AI SmartComplaints</span>
            </div>
            <div className="nav-links">
                <Link to="/" className="nav-link"><Home size={18} /> New Complaint</Link>
                <Link to="/complaints" className="nav-link"><ListIcon size={18} /> Track Complaints</Link>
            </div>
            <div className="nav-user">
                <span className="welcome-text">Welcome, {user?.name}</span>
                <button onClick={logout} className="btn-logout"><LogOut size={18} /> Logout</button>
            </div>
        </nav>
    );
};

const AppRoutes = () => {
    return (
        <Router>
            <Navbar />
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route 
                    path="/" 
                    element={
                        <ProtectedRoute>
                            <ComplaintRegistrationForm />
                        </ProtectedRoute>
                    } 
                />
                <Route 
                    path="/complaints" 
                    element={
                        <ProtectedRoute>
                            <ComplaintList />
                        </ProtectedRoute>
                    } 
                />
            </Routes>
        </Router>
    );
};

const App = () => {
    return (
        <AuthProvider>
            <AppRoutes />
        </AuthProvider>
    );
};

export default App;
