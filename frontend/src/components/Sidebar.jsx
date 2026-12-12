import { NavLink } from 'react-router-dom';

function Sidebar({ isAdmin }) {
  const menuItems = [
  { name: 'Dashboard', path: '/', icon: 'bi-grid' },
  { name: 'Income Management', path: '/income', icon: 'bi-wallet2' },
  { name: 'M-Pesa Transactions', path: '/transactions', icon: 'bi-phone' },
  { name: 'Development Projects', path: '/projects', icon: 'bi-building' },
  { name: 'Expenditure', path: '/expenditure', icon: 'bi-cash-stack' },

  ...(isAdmin
    ? [{ name: 'User Management', path: '/users', icon: 'bi-people' }]
    : []),
];

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <h4>ChurchFund</h4>
        <small>Financial Management</small>
      </div>

      <div className="sidebar-menu">
        <p className="sidebar-heading">MAIN MENU</p>

        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              isActive ? 'sidebar-link active' : 'sidebar-link'
            }
          >
            <i className={`bi ${item.icon}`}></i>
            <span>{item.name}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
}

export default Sidebar;
