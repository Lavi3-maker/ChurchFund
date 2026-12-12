
import { useNavigate } from 'react-router-dom';

function Topbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('churchfundToken');
    navigate('/login', { replace: true });
  };

  return (
    <div className="topbar">

      {/* PAGE INFORMATION */}
      <div className="topbar-left">
        <h5>Financial Overview</h5>
        <small>Welcome to ChurchFund</small>
      </div>

      {/* TOPBAR ACTIONS */}
      <div className="topbar-right">

        {/* PARISH NAME */}
        <div className="parish-name">
          <i className="bi bi-building"></i>
          <span>St. Mary's Catholic Parish</span>
        </div>

        {/* NOTIFICATIONS */}
        <button className="notification-btn" type="button">
          <i className="bi bi-bell"></i>
          <span className="notification-dot"></span>
        </button>

        {/* ADMIN PROFILE */}
        <div className="admin-profile">
          <div className="admin-avatar">FA</div>

          <div className="admin-info">
            <strong>Finance Admin</strong>
            <small>Administrator</small>
          </div>
        </div>

        {/* LOGOUT */}
        <button
          className="logout-btn"
          type="button"
          onClick={handleLogout}
          title="Logout"
        >
          <i className="bi bi-box-arrow-right"></i>
          <span>Logout</span>
        </button>

      </div>
    </div>
  );
}

export default Topbar;
