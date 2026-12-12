
import { useState, useEffect } from 'react';

const getFullName = (user) => {
  const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim();

  return fullName || user.username;
};

const getRole = (user) => {
  if (user.is_superuser) return 'System Administrator';

  if (user.role === 'ADMIN') return 'Finance Administrator';

  if (user.role === 'AUDITOR') return 'Church Leadership / Auditor';

  return user.role;
};

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch users from Django
  useEffect(() => {
    let ignore = false;

    const fetchUsers = async () => {
      const token = localStorage.getItem('churchfundToken');

      try {
        const response = await fetch(
          'http://127.0.0.1:8000/api/users/',
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error('Could not load system users.');
        }

        const data = await response.json();

        if (!ignore) {
          setUsers(
            Array.isArray(data)
              ? data
              : data.results || []
          );
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchUsers();

    return () => {
      ignore = true;
    };
  }, []);

  // Calculate user summaries
  const totalUsers = users.length;

  const administrators = users.filter(
    (user) => user.role === 'ADMIN' || user.is_superuser
  ).length;

  const auditors = users.filter(
    (user) => user.role === 'AUDITOR'
  ).length;

  return (
    <div className="users-page">

      {/* Page Heading */}
      <div className="page-header">
        <div>
          <h2>User Management</h2>
          <p>
            Manage system users and their access permissions.
          </p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* User Summary */}
      <div className="row g-3 mb-4">

        <div className="col-md-4">
          <div className="summary-card">
            <h6>Total Users</h6>
            <h3>{totalUsers}</h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="summary-card">
            <h6>Finance Administrators</h6>
            <h3>{administrators}</h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="summary-card">
            <h6>Church Leadership / Auditors</h6>
            <h3>{auditors}</h3>
          </div>
        </div>

      </div>

      {/* Users Table */}
      <div className="content-section">
        <h5>System Users</h5>
        <p>View authorised ChurchFund users and their access levels.</p>

        <div className="table-responsive">
          <table className="table align-middle">

            <thead>
              <tr>
                <th>Full Name</th>
                <th>Username</th>
                <th>Email Address</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="text-center py-4">
                    Loading system users...
                  </td>
                </tr>
              ) : users.length > 0 ? (
                users.map((user) => (
                  <tr key={user.id}>
                    <td>{getFullName(user)}</td>

                    <td>{user.username}</td>

                    <td>{user.email || 'Not provided'}</td>

                    <td>{getRole(user)}</td>

                    <td>
                      <span
                        className={`badge ${
                          user.is_active
                            ? 'bg-success'
                            : 'bg-secondary'
                        }`}
                      >
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-4">
                    No system users found.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>

      {/* Account Management Note */}
      <div className="alert alert-light border mt-3">
        <i className="bi bi-info-circle me-2"></i>
        New accounts and account status changes are currently managed
        through Django Administration.
      </div>

    </div>
  );
}

export default UserManagement;
