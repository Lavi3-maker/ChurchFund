
function SummaryCard({ title, amount, description, icon }) {
  return (
    <div className="summary-card">

      <div className="summary-card-top">
        <span>{title}</span>
        <i className={`bi ${icon}`}></i>
      </div>

      <h3>{amount}</h3>

      <p>{description}</p>

    </div>
  );
}

export default SummaryCard;
