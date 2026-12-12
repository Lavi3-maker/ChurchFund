function RecentActivity() {
  const activities = [
    {
      date: '01 Dec 2026',
      reference: 'MPESA001',
      description: 'Sunday Offertory',
      category: 'Offertory',
      amount: 'KES 15,000',
      type: 'Income',
    },
    {
      date: '30 Nov 2026',
      reference: 'MPESA002',
      description: 'Development Contribution',
      category: 'Projects',
      amount: 'KES 25,000',
      type: 'Income',
    },
    {
      date: '29 Nov 2026',
      reference: 'EXP001',
      description: 'Church Electricity Bill',
      category: 'Utilities',
      amount: 'KES 8,500',
      type: 'Expense',
    },
    {
      date: '28 Nov 2026',
      reference: 'EXP002',
      description: 'Church Cleaning Supplies',
      category: 'Maintenance',
      amount: 'KES 3,200',
      type: 'Expense',
    },
  ];

  return (
    <div className="activity-section">

      <div className="section-heading">
        <div>
          <h5>Recent Financial Activity</h5>
          <p>Latest income and expenditure records</p>
        </div>

        <button className="view-all-btn" type="button">
          View All
          <i className="bi bi-arrow-right"></i>
        </button>
      </div>

      <div className="table-responsive">
        <table className="table activity-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Reference</th>
              <th>Description</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Type</th>
            </tr>
          </thead>

          <tbody>
            {activities.map((activity, index) => (
              <tr key={index}>
                <td>{activity.date}</td>
                <td>{activity.reference}</td>
                <td>{activity.description}</td>
                <td>{activity.category}</td>
                <td className="activity-amount">
                  {activity.amount}
                </td>
                <td>
                  <span
                    className={
                      activity.type === 'Income'
                        ? 'activity-badge income-badge'
                        : 'activity-badge expense-badge'
                    }
                  >
                    {activity.type}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}

export default RecentActivity;
