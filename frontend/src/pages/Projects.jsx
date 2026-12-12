
import { useState, useEffect } from 'react';

const statusLabels = {
  ONGOING: 'Active',
  COMPLETED: 'Completed',
  ON_HOLD: 'On Hold',
};

const formatCurrency = (amount) =>
  `KES ${Number(amount || 0).toLocaleString('en-KE')}`;

const getProjectId = (record) => {
  if (typeof record.project === 'object' && record.project !== null) {
    return record.project.id;
  }

  return record.project;
};

function Projects({ isAdmin = false }) {
  const [projects, setProjects] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [expenditures, setExpenditures] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [showModal, setShowModal] = useState(false);

  const [newProject, setNewProject] = useState({
    name: '',
    budget: '',
    status: 'ONGOING',
  });

  // Fetch projects, allocations and expenditure from Django
  useEffect(() => {
    let ignore = false;

    const fetchProjectData = async () => {
      const token = localStorage.getItem('churchfundToken');

      try {
        const headers = {
          Authorization: `Token ${token}`,
        };

        const [projectResponse, allocationResponse, expenditureResponse] =
          await Promise.all([
            fetch('http://127.0.0.1:8000/api/projects/', { headers }),
            fetch('http://127.0.0.1:8000/api/project-allocations/', { headers }),
            fetch('http://127.0.0.1:8000/api/expenditure/', { headers }),
          ]);

        if (
          !projectResponse.ok ||
          !allocationResponse.ok ||
          !expenditureResponse.ok
        ) {
          throw new Error('Could not load project information.');
        }

        const projectData = await projectResponse.json();
        const allocationData = await allocationResponse.json();
        const expenditureData = await expenditureResponse.json();

        if (!ignore) {
          setProjects(
            Array.isArray(projectData)
              ? projectData
              : projectData.results || []
          );

          setAllocations(
            Array.isArray(allocationData)
              ? allocationData
              : allocationData.results || []
          );

          setExpenditures(
            Array.isArray(expenditureData)
              ? expenditureData
              : expenditureData.results || []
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

    fetchProjectData();

    return () => {
      ignore = true;
    };
  }, []);

  // Calculate allocated funds and paid expenditure for each project
  const projectRecords = projects.map((project) => {
    const projectAllocations = allocations.filter(
      (item) => Number(getProjectId(item)) === Number(project.id)
    );

    const projectExpenditures = expenditures.filter(
      (item) =>
        Number(getProjectId(item)) === Number(project.id) &&
        item.status === 'PAID'
    );

    const allocated = projectAllocations.reduce(
      (total, item) => total + Number(item.amount || 0),
      0
    );

    const expenditure = projectExpenditures.reduce(
      (total, item) => total + Number(item.amount || 0),
      0
    );

    return {
      ...project,
      allocated,
      expenditure,
      balance: allocated - expenditure,
    };
  });

  // Summary calculations
  const totalBudget = projects.reduce(
    (total, project) => total + Number(project.budget || 0),
    0
  );

  const activeProjects = projects.filter(
    (project) => project.status === 'ONGOING'
  ).length;

  // Add a project to Django
  const handleProjectSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError('');

    const token = localStorage.getItem('churchfundToken');

    // Use today's date as the project start date
    const today = new Date();
    const startDate = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-');

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/projects/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({
            name: newProject.name,
            budget: Number(newProject.budget),
            start_date: startDate,
            status: newProject.status,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const message = Object.values(data).flat().join(' ');
        throw new Error(message || 'Could not save project.');
      }

      setProjects((previousProjects) => [...previousProjects, data]);

      setNewProject({
        name: '',
        budget: '',
        status: 'ONGOING',
      });

      setShowModal(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="projects-page">

      {/* Page Heading */}
      <div className="page-header">
        <div>
          <h2>Development Projects</h2>
          <p>
            Monitor parish development projects, budgets and progress.
          </p>
        </div>

        {isAdmin && (
          <button
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
          >
            <i className="bi bi-plus-lg me-2"></i>
            Add Project
          </button>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* Project Summary */}
      <div className="row g-3 mb-4">

        <div className="col-md-4">
          <div className="summary-card">
            <h6>Total Projects</h6>
            <h3>{projects.length}</h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="summary-card">
            <h6>Total Project Budget</h6>
            <h3>{formatCurrency(totalBudget)}</h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="summary-card">
            <h6>Active Projects</h6>
            <h3>{activeProjects}</h3>
          </div>
        </div>

      </div>

      {/* Projects List */}
      <div className="content-section">
        <h5>Project Overview</h5>
        <p>View and monitor all parish development projects.</p>

        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Project Name</th>
                <th>Approved Budget</th>
                <th>Funds Allocated</th>
                <th>Expenditure</th>
                <th>Balance</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-4">
                    Loading projects...
                  </td>
                </tr>
              ) : projectRecords.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-4">
                    No development projects have been recorded yet.
                  </td>
                </tr>
              ) : (
                projectRecords.map((project) => (
                  <tr key={project.id}>
                    <td>{project.name}</td>

                    <td>{formatCurrency(project.budget)}</td>

                    <td>{formatCurrency(project.allocated)}</td>

                    <td>{formatCurrency(project.expenditure)}</td>

                    <td>{formatCurrency(project.balance)}</td>

                    <td>
                      <span
                        className={`badge ${
                          project.status === 'ONGOING'
                            ? 'bg-success'
                            : project.status === 'COMPLETED'
                            ? 'bg-secondary'
                            : 'bg-warning text-dark'
                        }`}
                      >
                        {statusLabels[project.status] || project.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Project Modal */}
      {showModal && (
        <div className="custom-modal-overlay">
          <div className="custom-modal">

            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5>Add New Project</h5>

              <button
                className="btn-close"
                onClick={() => setShowModal(false)}
              ></button>
            </div>

            <form onSubmit={handleProjectSubmit}>

              <div className="mb-3">
                <label className="form-label">Project Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter project name"
                  value={newProject.name}
                  onChange={(e) =>
                    setNewProject({
                      ...newProject,
                      name: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Approved Budget (KES)</label>
                <input
                  type="number"
                  className="form-control"
                  min="0"
                  step="0.01"
                  value={newProject.budget}
                  onChange={(e) =>
                    setNewProject({
                      ...newProject,
                      budget: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label">Project Status</label>
                <select
                  className="form-select"
                  value={newProject.status}
                  onChange={(e) =>
                    setNewProject({
                      ...newProject,
                      status: e.target.value,
                    })
                  }
                >
                  <option value="ONGOING">Active</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="ON_HOLD">On Hold</option>
                </select>
              </div>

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
                  {saving ? 'Saving...' : 'Save Project'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Projects;
