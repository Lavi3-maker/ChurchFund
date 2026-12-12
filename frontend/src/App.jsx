
import { BrowserRouter, Routes, Route, } from 'react-router-dom';
import './App.css';

import MainLayout from './components/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Login page */}
                <Route path="/login" element={<Login />} />

                {/* Protected ChurchFund application */}
                <Route
                    path="/*"
                    element={
                        <ProtectedRoute>
                            <MainLayout />
                        </ProtectedRoute>
                    }
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
