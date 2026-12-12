
import { useState, useEffect } from 'react';

const methodLabels = {
  MPESA: 'M-Pesa',
  CASH: 'Cash',
  BANK: 'Bank',
};

const statusLabels = {
  PAID: 'Paid',
  PENDING: 'Pending',
};

const formatCurrency = (amount) =>
  `KES ${Number(amount || 0).toLocaleString('en-KE')}`;

const formatDate = (date) => {
  if (!date) return 'Not yet paid';

  return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getProjectId = (record) => {
  if (typeof record.project === 'object' && record.project !== null) {
    return record.project.id;
  }

  return record.project;
};

function Expenditure({ isAdmin = false }) {
  const [expenditures, setExpenditures] = useState([]);
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedMethod, setSelectedMethod] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  const [showModal, setShowModal] = useState(false);

  const [newExpenditure, setNewExpenditure] = useState({
    date: '',
    description: '',
    category: 'Utilities',
    project: '',
    method: 'CASH',
    amount: '',
    status: 'PENDING',
  });

  // Fetch expenditure records and development projects
  useEffect(() => {
    let ignore = false;

    const fetchData = async () => {
      const token = localStorage.getItem('churchfundToken');

      const headers = {
        Authorization: `Token ${token}`,
      };

      try {
        const [expenditureResponse, projectResponse] = await Promise.all([
          fetch('http://127.0.0.1:8000/api/expenditure/', { headers }),
          fetch('http://127.0.0.1:8000/api/projects/', { headers }),
        ]);

        if (!expenditureResponse.ok || !projectResponse.ok) {
          throw new Error('Could not load expenditure information.');
        }

        const expenditureData = await expenditureResponse.json();
        const projectData = await projectResponse.json();

        if (!ignore) {
          setExpenditures(
            Array.isArray(expenditureData)
              ? expenditureData
              : expenditureData.results || []
          );

          setProjects(
            Array.isArray(projectData)
              ? projectData
              : projectData.results || []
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

    fetchData();

    return () => {
      ignore = true;
    };
  }, []);

  // Find project name for each expenditure record
  const getProjectName = (expense) => {
    if (!expense.project) return 'General Operations';

    if (expense.project_name) return expense.project_name;

    const projectId = getProjectId(expense);
    const project = projects.find(
      (item) => Number(item.id) === Number(projectId)
    );

    return project ? project.name : 'General Operations';
  };

  // Prepare records for display
  const displayExpenditures = expenditures.map((expense) => ({
    ...expense,
    projectDisplay: getProjectName(expense),
    dateDisplay: formatDate(expense.date_paid),
    methodDisplay: methodLabels[expense.payment_method] || expense.payment_method,
    statusDisplay: statusLabels[expense.status] || expense.status,
  }));

  // Search and filters
  const filteredExpenditures = displayExpenditures.filter((expense) => {
    const matchesSearch =
      (expense.reference || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (expense.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      expense.projectDisplay.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' ||
      (expense.category || '') === selectedCategory;

    const matchesMethod =
      selectedMethod === 'All' ||
      expense.payment_method === selectedMethod;

    const matchesStatus =
      selectedStatus === 'All' ||
      expense.status === selectedStatus;

    return (
      matchesSearch &&
      matchesCategory &&
      matchesMethod &&
      matchesStatus
    );
  });

  // Summary calculations
  const paidExpenditures = expenditures.filter(
    (expense) => expense.status === 'PAID'
  );

  const totalExpenditure = paidExpenditures.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  const today = new Date().toLocaleDateString('en-CA');

  const expenditureToday = paidExpenditures
    .filter((expense) => expense.date_paid === today)
    .reduce((total, expense) => total + Number(expense.amount || 0), 0);

  // Record a new expenditure
  const handleExpenditureSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError('');

    const token = localStorage.getItem('churchfundToken');

    const isDevelopment = newExpenditure.category === 'Development';

    const payload = {
      reference: `EXP${Date.now()}`,
      description: newExpenditure.description,
      type: isDevelopment ? 'DEVELOPMENT' : 'OPERATING',
      category: newExpenditure.category,
      amount: Number(newExpenditure.amount),
      payment_method: newExpenditure.method,
      status: newExpenditure.status,
      date_paid:
        newExpenditure.status === 'PAID'
          ? newExpenditure.date
          : null,
      project: isDevelopment ? Number(newExpenditure.project) : null,
    };

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/expenditure/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const message = Object.values(data).flat().join(' ');
        throw new Error(message || 'Could not save expenditure.');
      }

      setExpenditures((previousRecords) => [
        data,
        ...previousRecords,
      ]);

      setNewExpenditure({
        date: '',
        description: '',
        category: 'Utilities',
        project: '',
        method: 'CASH',
        amount: '',
        status: 'PENDING',
      });

      setShowModal(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="expenditure-page">

      {/* Page Heading */}
      <div className="page-header">
        <div>
          <h2>Expenditure Management</h2>
          <p>
            Record and monitor parish expenses and payments.
          </p>
        </div>

        {isAdmin && (
          <button
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
          >
            <i className="bi bi-plus-lg me-2"></i>
            Record Expenditure
          </button>
        )}
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* Expenditure Summary */}
      <div className="row g-3 mb-4">

        <div className="col-md-4">
          <div className="summary-card">
            <h6>Total Expenditure</h6>
            <h3>{formatCurrency(totalExpenditure)}</h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="summary-card">
            <h6>Total Records</h6>
            <h3>{expenditures.length}</h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="summary-card">
            <h6>Expenditure Today</h6>
            <h3>{formatCurrency(expenditureToday)}</h3>
          </div>
        </div>

      </div>

      {/* Expenditure Records */}
      <div className="content-section">
        <h5>Expenditure Records</h5>
        <p>View and manage recorded parish expenses.</p>

        <div className="row g-3 mb-4">

          <div className="col-md-5">
            <input
              type="text"
              className="form-control"
              placeholder="Search reference, description or project..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="col-md-2">
            <select
              className="form-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="Development">Development</option>
              <option value="Utilities">Utilities</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Administration">Administration</option>
            </select>
          </div>

          <div className="col-md-2">
            <select
              className="form-select"
              value={selectedMethod}
              onChange={(e) => setSelectedMethod(e.target.value)}
            >
              <option value="All">All Methods</option>
              <option value="MPESA">M-Pesa</option>
              <option value="BANK">Bank</option>
              <option value="CASH">Cash</option>
            </select>
          </div>

          <div className="col-md-2">
            <select
              className="form-select"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="PAID">Paid</option>
              <option value="PENDING">Pending</option>
            </select>
          </div>

          <div className="col-md-1">
            <button
              className="btn btn-outline-secondary w-100"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
                setSelectedMethod('All');
                setSelectedStatus('All');
              }}
              title="Reset filters"
            >
              <i className="bi bi-arrow-counterclockwise"></i>
            </button>
          </div>

        </div>

        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Date</th>
                <th>Reference</th>
                <th>Description</th>
                <th>Category</th>
                <th>Project</th>
                <th>Payment Method</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-4">
                    Loading expenditure records...
                  </td>
                </tr>
              ) : filteredExpenditures.length > 0 ? (
                filteredExpenditures.map((expense) => (
                  <tr key={expense.id}>
                    <td>{expense.dateDisplay}</td>
                    <td>{expense.reference}</td>
                    <td>{expense.description}</td>
                    <td>{expense.category}</td>
                    <td>{expense.projectDisplay}</td>
                    <td>{expense.methodDisplay}</td>
                    <td>{formatCurrency(expense.amount)}</td>
                    <td>
                      <span
                        className={`badge ${
                          expense.status === 'PAID'
                            ? 'bg-success'
                            : 'bg-warning text-dark'
                        }`}
                      >
                        {expense.statusDisplay}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="text-center py-4">
                    No expenditures found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Expenditure Modal */}
      {showModal && (
        <div className="custom-modal-overlay">
          <div className="custom-modal">

            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5>Record New Expenditure</h5>

              <button
                type="button"
                className="btn-close"
                onClick={() => setShowModal(false)}
              ></button>
            </div>

            <form onSubmit={handleExpenditureSubmit}>

              {/* Description */}
              <div className="mb-3">
                <label className="form-label">Description</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Purchase of construction materials"
                  value={newExpenditure.description}
                  onChange={(e) =>
                    setNewExpenditure({
                      ...newExpenditure,
                      description: e.target.value,
                    })
                  }
                  required
                />
              </div>

              {/* Category */}
              <div className="mb-3">
                <label className="form-label">Expenditure Category</label>
                <select
                  className="form-select"
                  value={newExpenditure.category}
                  onChange={(e) =>
                    setNewExpenditure({
                      ...newExpenditure,
                      category: e.target.value,
                      project: '',
                    })
                  }
                >
                  <option value="Development">Development</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Administration">Administration</option>
                </select>
              </div>

              {/* Project */}
              {newExpenditure.category === 'Development' && (
                <div className="mb-3">
                  <label className="form-label">Development Project</label>

                  <select
                    className="form-select"
                    value={newExpenditure.project}
                    onChange={(e) =>
                      setNewExpenditure({
                        ...newExpenditure,
                        project: e.target.value,
                      })
                    }
                    required
                  >
                    <option value="">Select a project</option>

                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Payment Method */}
              <div className="mb-3">
                <label className="form-label">Payment Method</label>
                <select
                  className="form-select"
                  value={newExpenditure.method}
                  onChange={(e) =>
                    setNewExpenditure({
                      ...newExpenditure,
                      method: e.target.value,
                    })
                  }
                >
                  <option value="CASH">Cash</option>
                  <option value="BANK">Bank</option>
                  <option value="MPESA">M-Pesa</option>
                </select>
              </div>

              {/* Amount */}
              <div className="mb-3">
                <label className="form-label">Amount (KES)</label>
                <input
                  type="number"
                  className="form-control"
                  min="0"
                  step="0.01"
                  placeholder="Enter amount"
                  value={newExpenditure.amount}
                  onChange={(e) =>
                    setNewExpenditure({
                      ...newExpenditure,
                      amount: e.target.value,
                    })
                  }
                  required
                />
              </div>

              {/* Status */}
              <div className="mb-3">
                <label className="form-label">Payment Status</label>
                <select
                  className="form-select"
                  value={newExpenditure.status}
                  onChange={(e) =>
                    setNewExpenditure({
                      ...newExpenditure,
                      status: e.target.value,
                      date:
                        e.target.value === 'PENDING'
                          ? ''
                          : newExpenditure.date,
                    })
                  }
                >
                  <option value="PENDING">Pending</option>
                  <option value="PAID">Paid</option>
                </select>
              </div>

              {/* Payment Date - only required when paid */}
              {newExpenditure.status === 'PAID' && (
                <div className="mb-4">
                  <label className="form-label">Payment Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={newExpenditure.date}
                    onChange={(e) =>
                      setNewExpenditure({
                        ...newExpenditure,
                        date: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              )}

              {/* Buttons */}
              <div className="d-flex justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Expenditure'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Expenditure;
