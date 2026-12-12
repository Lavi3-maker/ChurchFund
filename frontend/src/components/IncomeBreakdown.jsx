function IncomeBreakdown() {
  const incomeSources = [
    {
      name: 'Sunday Offertory',
      amount: 'KES 85,000',
      percentage: 40,
      color: '#c5a45d',
    },
    {
      name: 'Tithes',
      amount: 'KES 65,000',
      percentage: 30,
      color: '#344d70',
    },
    {
      name: 'Wine / Communion Offertory',
      amount: 'KES 30,000',
      percentage: 15,
      color: '#8a9bb1',
    },
    {
      name: 'Development Projects',
      amount: 'KES 32,500',
      percentage: 15,
      color: '#5c9b7c',
    },
  ];

  return (
    <div className="income-breakdown-section">

      <div className="section-heading">
        <div>
          <h5>Income Breakdown</h5>
          <p>Distribution of income by category</p>
        </div>
      </div>

      {incomeSources.map((source) => (
        <div className="income-source" key={source.name}>

          <div className="income-source-info">
            <span>{source.name}</span>
            <strong>{source.amount}</strong>
          </div>

          <div className="progress">
            <div
              className="progress-bar"
              role="progressbar"
              style={{
                width: `${source.percentage}%`,
                backgroundColor: source.color,
              }}
              aria-valuenow={source.percentage}
              aria-valuemin="0"
              aria-valuemax="100"
            ></div>
          </div>

        </div>
      ))}

    </div>
  );
}

export default IncomeBreakdown;
