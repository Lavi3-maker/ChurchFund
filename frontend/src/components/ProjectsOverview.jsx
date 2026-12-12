
function ProjectsOverview() {
  const projects = [
    {
      name: 'Church Hall Construction',
      description: 'Construction of the new parish hall',
      target: 2000000,
      raised: 1250000,
      spent: 800000,
    },
    {
      name: 'Chapel Renovation',
      description: 'Renovation and improvement of the chapel',
      target: 1000000,
      raised: 650000,
      spent: 400000,
    },
    {
      name: 'Church Compound Improvement',
      description: 'Landscaping and compound improvements',
      target: 500000,
      raised: 200000,
      spent: 100000,
    },
  ];

  return (
    <div className="projects-overview-section">
      <div className="section-heading">
        <div>
          <h5>Development Projects</h5>
          <p>Progress of ongoing parish development projects</p>
        </div>
      </div>

      {projects.map((project) => {
        const percentage = Math.min(
          (project.raised / project.target) * 100,
          100
        );

        return (
          <div className="project-progress-item" key={project.name}>
            <div className="project-progress-heading">
              <div>
                <h6>{project.name}</h6>
                <p>{project.description}</p>
              </div>
              <span>{percentage.toFixed(0)}%</span>
            </div>

            <div className="progress">
              <div
                className="progress-bar"
                role="progressbar"
                style={{ width: `${percentage}%` }}
                aria-valuenow={percentage}
                aria-valuemin="0"
                aria-valuemax="100"
              ></div>
            </div>

            <div className="project-financial-details">
              <span>Raised: KES {project.raised.toLocaleString()}</span>
              <span>Target: KES {project.target.toLocaleString()}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ProjectsOverview;
