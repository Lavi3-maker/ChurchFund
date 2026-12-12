
import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';

import Sidebar from './Sidebar';
import Topbar from './Topbar';

import Dashboard from '../pages/Dashboard';
import Income from '../pages/Income';
import MpesaTransactions from '../pages/MpesaTransactions';
import Projects from '../pages/Projects';
import Expenditure from '../pages/Expenditure';
import UserManagement from '../pages/UserManagement';

function MainLayout() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('churchfundToken');

      try {
        const response = await fetch('http://127.0.0.1:8000/api/me/', {
          headers: {
            Authorization: `Token ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Could not retrieve user details');
        }

        const data = await response.json();
        setUser(data);

      } catch (error) {
        console.error('User retrieval failed:', error);
      }
    };

    fetchUser();
  }, []);

  if (!user) {
    return <div className="loading">Loading ChurchFund...</div>;
  }

  const isAdmin = user.is_superuser || user.role === 'ADMIN';

  return (
    <div className="app-layout">

      <Sidebar user={user} isAdmin={isAdmin} />

      <div className="main-content">

        <Topbar user={user} />

        <div className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/income" element={<Income isAdmin={isAdmin} />} />
            <Route path="/transactions" element={<MpesaTransactions />} />
            <Route path="/projects" element={<Projects isAdmin={isAdmin} />} />
            <Route path="/expenditure" element={<Expenditure isAdmin={isAdmin} />} />

            {isAdmin && (
              <Route path="/users" element={<UserManagement />} />
            )}
          </Routes>
        </div>

      </div>

    </div>
  );
}

export default MainLayout;
