
import { useState, useEffect } from 'react';

// 1. FORMAT TRANSACTION STATUS
const statusLabels = {
  COMPLETED: 'Successful',
  PENDING: 'Pending',
  FAILED: 'Failed',
  UNMATCHED: 'Unmatched',
};

// 2. FORMAT TRANSACTION DATE
const formatTransactionDate = (date) => {
  if (!date) return '-';

  return new Date(date).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// 3. CONVERT DJANGO RECORDS FOR DISPLAY
const formatTransaction = (item) => ({
  id: item.id,
  receipt: item.receipt_number,
  phone: item.phone_number,
  reference: item.income_reference || 'Not matched',
  amount: Number(item.amount),
  date: formatTransactionDate(item.transaction_date),
  status: statusLabels[item.status] || item.status,
});

function MpesaTransactions() {

  // 4. TRANSACTION STATES
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 5. SEARCH AND FILTER STATES
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // 6. TRANSACTION DETAILS MODAL
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  // 7. FETCH TRANSACTIONS FROM DJANGO
  useEffect(() => {
    let ignore = false;

    const fetchTransactions = async () => {
      const token = localStorage.getItem('churchfundToken');

      try {
        const response = await fetch(
          'http://127.0.0.1:8000/api/mpesa-transactions/',
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch M-Pesa transactions.');
        }

        const data = await response.json();

        const records = Array.isArray(data)
          ? data
          : data.results || [];

        if (!ignore) {
          setTransactions(records.map(formatTransaction));
        }

      } catch (error) {
        console.error(error);

        if (!ignore) {
          setError(
            'Unable to load M-Pesa transactions. Please refresh and try again.'
          );
        }

      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchTransactions();

    return () => {
      ignore = true;
    };
  }, []);

  // 8. TRANSACTION SUMMARY
  const totalTransactions = transactions.length;

  const successfulTransactions = transactions.filter(
    (transaction) => transaction.status === 'Successful'
  ).length;

  const transactionsRequiringReview = transactions.filter(
    (transaction) =>
      transaction.status === 'Pending' ||
      transaction.status === 'Unmatched'
  ).length;

  // 9. SEARCH AND FILTER TRANSACTIONS
  const filteredTransactions = transactions.filter((transaction) => {

    const matchesSearch =
      transaction.receipt.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.phone.includes(searchTerm) ||
      transaction.reference.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      selectedStatus === 'All' ||
      transaction.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  // 10. PAGE DISPLAY
  return (
    <div className="mpesa-page">

      {/* PAGE HEADING */}
      <div className="page-header">
        <div>
          <h2>M-Pesa Transactions</h2>
          <p>
            Monitor and manage incoming M-Pesa payments.
          </p>
        </div>
      </div>

      {/* TRANSACTION SUMMARY */}
      <div className="row">

        <div className="col-md-4">
          <div className="summary-card">
            <h6>Total Transactions</h6>
            <h3>{totalTransactions}</h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="summary-card">
            <h6>Successful Transactions</h6>
            <h3>{successfulTransactions}</h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="summary-card">
            <h6>Transactions Requiring Review</h6>
            <h3>{transactionsRequiringReview}</h3>
          </div>
        </div>

      </div>

      {/* TRANSACTION HISTORY */}
      <div className="content-section mt-4">

        <h5>Transaction History</h5>
        <p>M-Pesa payments received by the parish.</p>

        {/* SEARCH AND FILTERS */}
        <div className="row g-3 mb-4">

          <div className="col-md-8">
            <input
              type="text"
              className="form-control"
              placeholder="Search receipt, phone number or account reference..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="col-md-3">
            <select
              className="form-select"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="All">All Transactions</option>
              <option value="Successful">Successful</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
              <option value="Unmatched">Unmatched</option>
            </select>
          </div>

          <div className="col-md-1">
            <button
              type="button"
              className="btn btn-outline-secondary w-100"
              title="Reset filters"
              onClick={() => {
                setSearchTerm('');
                setSelectedStatus('All');
              }}
            >
              <i className="bi bi-arrow-counterclockwise"></i>
            </button>
          </div>

        </div>

        {/* TRANSACTION TABLE */}
        <div className="table-responsive">

          <table className="table align-middle">

            <thead>
              <tr>
                <th>Date</th>
                <th>M-Pesa Receipt</th>
                <th>Phone Number</th>
                <th>Account Reference</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {loading && (
                <tr>
                  <td colSpan="7" className="text-center py-4">
                    Loading M-Pesa transactions...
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

              {!loading && !error && filteredTransactions.length > 0 && (
                filteredTransactions.map((transaction) => (

                  <tr key={transaction.id}>

                    <td>{transaction.date}</td>

                    <td>{transaction.receipt}</td>

                    <td>{transaction.phone}</td>

                    <td>{transaction.reference}</td>

                    <td>
                      KES {transaction.amount.toLocaleString()}
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          transaction.status === 'Successful'
                            ? 'bg-success'
                            : transaction.status === 'Pending' ||
                              transaction.status === 'Unmatched'
                            ? 'bg-warning text-dark'
                            : 'bg-danger'
                        }`}
                      >
                        {transaction.status}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => setSelectedTransaction(transaction)}
                      >
                        <i className="bi bi-eye"></i> View
                      </button>
                    </td>

                  </tr>

                ))
              )}

              {!loading && !error && filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-4">
                    No transactions found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* TRANSACTION DETAILS MODAL */}
      {selectedTransaction && (

        <div className="custom-modal-overlay">

          <div className="custom-modal">

            <div className="d-flex justify-content-between align-items-center mb-4">

              <h5>Transaction Details</h5>

              <button
                type="button"
                className="btn-close"
                onClick={() => setSelectedTransaction(null)}
              ></button>

            </div>

            <div className="transaction-detail">

              <p>
                <strong>M-Pesa Receipt:</strong>
                <br />
                {selectedTransaction.receipt}
              </p>

              <p>
                <strong>Phone Number:</strong>
                <br />
                {selectedTransaction.phone}
              </p>

              <p>
                <strong>Account Reference:</strong>
                <br />
                {selectedTransaction.reference}
              </p>

              <p>
                <strong>Amount:</strong>
                <br />
                KES {selectedTransaction.amount.toLocaleString()}
              </p>

              <p>
                <strong>Date:</strong>
                <br />
                {selectedTransaction.date}
              </p>

              <p>
                <strong>Status:</strong>
                <br />
                {selectedTransaction.status}
              </p>

            </div>

            <div className="text-end mt-3">

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelectedTransaction(null)}
              >
                Close
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default MpesaTransactions;
