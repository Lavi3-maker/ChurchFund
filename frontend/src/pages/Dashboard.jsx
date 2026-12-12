import RecentActivity from '../components/RecentActivity';
import IncomeBreakdown from '../components/IncomeBreakdown';
import ProjectsOverview from '../components/ProjectsOverview';
import SummaryCard from '../components/SummaryCard';

function Dashboard() {
  return (
    <div className="dashboard">

      {/* DASHBOARD HEADING */}
      <div className="dashboard-header">
        <div>
          <h2>Dashboard</h2>
          <p>Financial overview of St. Mary's Catholic Parish</p>
        </div>

        <div className="financial-year">
          <i className="bi bi-calendar3"></i>
          <span>Financial Year 2026</span>
        </div>
      </div>

      {/* FINANCIAL SUMMARY CARDS */}
      <div className="summary-cards">

        <SummaryCard
          title="TOTAL INCOME"
          amount="KES 0.00"
          description="Income received this financial year"
          icon="bi-wallet2"
        />

        <SummaryCard
          title="TOTAL EXPENDITURE"
          amount="KES 0.00"
          description="Expenditure this financial year"
          icon="bi-receipt"
        />

        <SummaryCard
          title="AVAILABLE BALANCE"
          amount="KES 0.00"
          description="Current financial balance"
          icon="bi-bank"
        />

        <SummaryCard
          title="ACTIVE PROJECTS"
          amount="0"
          description="Ongoing development projects"
          icon="bi-building"
        />

      </div>
      {/* RECENT FINANCIAL ACTIVITY */}
<RecentActivity />

{/* INCOME BREAKDOWN */}
<div className="dashboard-bottom-grid">
  <IncomeBreakdown />
  <ProjectsOverview />
</div>

    </div>
  );
}

export default Dashboard;
