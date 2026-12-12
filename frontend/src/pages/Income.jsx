
import { useState, useEffect } from 'react';

// 1. CATEGORY LABELS
const categoryLabels = {
  OFFERTORY: 'Offertory',
  TITHE: 'Tithe',
  WINE: 'Wine',
  'PROJECT-CHAPEL': 'Projects',
  'PROJECT-HALL': 'Projects',
};

// 2. PAYMENT METHOD LABELS
const methodLabels = {
  MPESA: 'M-Pesa',
  CASH: 'Cash',
  BANK: 'Bank',
};

// 3. CONVERT DJANGO RECORDS FOR DISPLAY
const formatIncomeRecord = (item) => ({
  id: item.id,
  date: item.date_received,
  reference: item.reference,
  description: item.description,
  category: categoryLabels[item.category] || item.category,
  method: methodLabels[item.payment_method] || item.payment_method,
  amount: Number(item.amount),
  status: item.status
    ? item.status.charAt(0) + item.status.slice(1).toLowerCase()
    : '',
});

function Income({ isAdmin = false }) {

  // 4. INCOME RECORDS
  const [incomeRecords, setIncomeRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // 5. SEARCH AND FILTER STATES
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedMethod, setSelectedMethod] = useState('All');

  // 6. MODAL AND FORM STATES
  const [showModal, setShowModal] = useState(false);
  const [formError, setFormError] = useState('');

  const [newIncome, setNewIncome] = useState({
    date_received: '',
    reference: '',
    description: '',
    category: 'OFFERTORY',
    payment_method: 'CASH',
    amount: '',
    status: 'CONFIRMED',
  });

  // 7. FETCH INCOME RECORDS FROM DJANGO
  useEffect(() => {
    let ignore = false;

    const fetchIncome = async () => {
      const token = localStorage.getItem('churchfundToken');

      try {
        const response = await fetch(
          'http://127.0.0.1:8000/api/income/',
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch income records.');
        }

        const data = await response.json();
        const records = Array.isArray(data)
          ? data
          : data.results || [];

        if (!ignore) {
          setIncomeRecords(records.map(formatIncomeRecord));
        }
      } catch (error) {
        console.error(error);

        if (!ignore) {
          setError(
            'Unable to load income records. Please refresh and try again.'
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchIncome();

    return () => {
      ignore = true;
    };
  }, []);

  // 7. INCOME CALCULATIONS

// Only confirmed records count as actual income
const confirmedRecords = incomeRecords.filter(
  (record) => record.status === 'Confirmed'
);

const totalIncome = confirmedRecords.reduce(
  (total, record) => total + record.amount,
  0
);

const totalTransactions = incomeRecords.length;

const currentDate = new Date();

const today = [
  currentDate.getFullYear(),
  String(currentDate.getMonth() + 1).padStart(2, '0'),
  String(currentDate.getDate()).padStart(2, '0'),
].join('-');

const incomeToday = confirmedRecords
  .filter((record) => record.date === today)
  .reduce((total, record) => total + record.amount, 0);
  // 8. SEARCH AND FILTER RECORDS
  const filteredRecords = incomeRecords.filter((record) => {

    const matchesSearch =
      record.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.reference.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' ||
      record.category === selectedCategory;

    const matchesMethod =
      selectedMethod === 'All' ||
      record.method === selectedMethod;

    return matchesSearch && matchesCategory && matchesMethod;
  });

  // 9. FORMAT DATES
  const formatDate = (date) => {
    if (!date) return '-';

    return new Date(date + 'T00:00:00').toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  // 10. RESET FORM
  const resetForm = () => {
    setNewIncome({
      date_received: '',
      reference: '',
      description: '',
      category: 'OFFERTORY',
      payment_method: 'CASH',
      amount: '',
      status: 'CONFIRMED',
    });

    setFormError('');
  };

  // 11. SAVE INCOME TO DJANGO
  const handleIncomeSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem('churchfundToken');

    try {
      setSaving(true);
      setFormError('');

      const response = await fetch('http://127.0.0.1:8000/api/income/', {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },

        body: JSON.stringify({
          ...newIncome,
          amount: Number(newIncome.amount),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const message = Object.values(data).flat().join(' ');
        throw new Error(message || 'Unable to save income record.');
      }

      // Add the newly saved record to the table
      setIncomeRecords((previousRecords) => [
        formatIncomeRecord(data),
        ...previousRecords,
      ]);

      resetForm();
      setShowModal(false);

    } catch (error) {
      console.error(error);
      setFormError(error.message || 'Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // 12. PAGE DISPLAY
  return (
    <div className="income-page">

      {/* PAGE HEADING */}
      <div className="page-header">
        <div>
          <h2>Income Management</h2>
          <p>Monitor and manage all parish income records</p>
        </div>

        {isAdmin && (
          <button
            className="primary-btn"
            type="button"
            onClick={() => setShowModal(true)}
          >
            <i className="bi bi-plus-lg"></i>
            Record Income
          </button>
        )}
      </div>

      {/* INCOME SUMMARY */}
      <div className="income-summary-grid">

        <div className="income-summary-card">
          <div className="income-summary-icon">
            <i className="bi bi-wallet2"></i>
          </div>
          <p>Total Income</p>
          <h4>KES {totalIncome.toLocaleString()}</h4>
          <span>All recorded income</span>
        </div>

        <div className="income-summary-card">
          <div className="income-summary-icon">
            <i className="bi bi-receipt"></i>
          </div>
          <p>Total Transactions</p>
          <h4>{totalTransactions}</h4>
          <span>Recorded contributions</span>
        </div>

        <div className="income-summary-card">
          <div className="income-summary-icon">
            <i className="bi bi-calendar-check"></i>
          </div>
          <p>Income Today</p>
          <h4>KES {incomeToday.toLocaleString()}</h4>
          <span>
            {currentDate.toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </span>
        </div>

      </div>

      {/* INCOME RECORDS SECTION */}
      <div className="income-records-section">

        <div className="income-records-heading">
          <div>
            <h5>Income Records</h5>
            <p>A record of all contributions received by the parish</p>
          </div>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="income-filters">

          <div className="income-search">
            <i className="bi bi-search"></i>

            <input
              type="text"
              placeholder="Search by description or reference..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="form-select income-filter-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Offertory">Offertory</option>
            <option value="Tithe">Tithe</option>
            <option value="Wine">Wine</option>
            <option value="Projects">Projects</option>
          </select>

          <select
            className="form-select income-filter-select"
            value={selectedMethod}
            onChange={(e) => setSelectedMethod(e.target.value)}
          >
            <option value="All">All Payment Methods</option>
            <option value="M-Pesa">M-Pesa</option>
            <option value="Cash">Cash</option>
            <option value="Bank">Bank</option>
          </select>

          <button
            type="button"
            className="reset-filter-btn"
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('All');
              setSelectedMethod('All');
            }}
          >
            <i className="bi bi-arrow-counterclockwise"></i>
            Reset
          </button>

        </div>

        {/* INCOME TABLE */}
        <div className="table-responsive">

          <table className="table income-table">

            <thead>
              <tr>
                <th>Date</th>
                <th>Reference</th>
                <th>Description</th>
                <th>Category</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {loading && (
                <tr>
                  <td colSpan="7" className="text-center py-4">
                    Loading income records...
                  </td>
                </tr>
              )}

              {error && (
                <tr>
                  <td colSpan="7" className="text-center text-danger py-4">
                    {error}
                  </td>
                </tr>
              )}

              {!loading && !error && filteredRecords.map((record) => (

                <tr key={record.id}>

                  <td>{formatDate(record.date)}</td>
                  <td>{record.reference}</td>
                  <td>{record.description}</td>
                  <td>{record.category}</td>
                  <td>{record.method}</td>

                  <td className="income-record-amount">
                    KES {record.amount.toLocaleString()}
                  </td>

                  <td>
                    <span className="income-status-badge">
                      {record.status}
                    </span>
                  </td>

                </tr>

              ))}

              {!loading && !error && filteredRecords.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-4">
                    No income records found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* RECORD INCOME MODAL */}
      {showModal && isAdmin && (

        <div className="custom-modal-overlay">

          <div className="custom-modal">

            <div className="custom-modal-header">

              <div>
                <h5>Record New Income</h5>
                <p>Enter the details of the contribution received.</p>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowModal(false)}
              >
                <i className="bi bi-x-lg"></i>
              </button>

            </div>

            <form onSubmit={handleIncomeSubmit}>

              <div className="custom-modal-body">

                {/* DATE */}
                <div className="form-group">
                  <label>Date Received</label>

                  <input
                    type="date"
                    className="form-control"
                    value={newIncome.date_received}
                    onChange={(e) =>
                      setNewIncome({
                        ...newIncome,
                        date_received: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                {/* REFERENCE */}
                <div className="form-group">
                  <label>Reference Number</label>

                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. CASH003"
                    value={newIncome.reference}
                    onChange={(e) =>
                      setNewIncome({
                        ...newIncome,
                        reference: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                {/* DESCRIPTION */}
                <div className="form-group">
                  <label>Income Description</label>

                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Sunday Offertory"
                    value={newIncome.description}
                    onChange={(e) =>
                      setNewIncome({
                        ...newIncome,
                        description: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                {/* CATEGORY */}
                <div className="form-group">
                  <label>Income Category</label>

                  <select
                    className="form-select"
                    value={newIncome.category}
                    onChange={(e) =>
                      setNewIncome({
                        ...newIncome,
                        category: e.target.value,
                      })
                    }
                  >
                    <option value="OFFERTORY">Offertory</option>
                    <option value="TITHE">Tithe</option>
                    <option value="WINE">Wine / Communion Offertory</option>
                    <option value="PROJECT-CHAPEL">Chapel Development</option>
                    <option value="PROJECT-HALL">Church Hall Development</option>
                  </select>
                </div>

                {/* PAYMENT METHOD */}
                <div className="form-group">
                  <label>Payment Method</label>

                  <select
                    className="form-select"
                    value={newIncome.payment_method}
                    onChange={(e) =>
                      setNewIncome({
                        ...newIncome,
                        payment_method: e.target.value,
                      })
                    }
                  >
                    <option value="CASH">Cash</option>
                    <option value="MPESA">M-Pesa</option>
                    <option value="BANK">Bank</option>
                  </select>
                </div>

                {/* AMOUNT */}
                <div className="form-group">
                  <label>Amount (KES)</label>

                  <input
                    type="number"
                    className="form-control"
                    placeholder="Enter amount"
                    min="0"
                    step="0.01"
                    value={newIncome.amount}
                    onChange={(e) =>
                      setNewIncome({
                        ...newIncome,
                        amount: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                {formError && (
                  <p className="text-danger mt-2">{formError}</p>
                )}

              </div>

              {/* MODAL FOOTER */}
              <div className="custom-modal-footer">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setShowModal(false);
                    setFormError('');
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={saving}
                >
                  <i className="bi bi-check-lg"></i>
                  {saving ? 'Saving...' : 'Save Income'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Income;
