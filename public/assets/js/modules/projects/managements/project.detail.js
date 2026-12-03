
import {fetchProjectId, fetchProjectBudget, fetchProjectMilestone} from "./project.data.js";
import { handleAuthError } from "../../../shared/handleError.js";

document.addEventListener('DOMContentLoaded', () => {
    const projectDetailContent = document.getElementById('project-detail-content');
    const loadingSpinner = document.getElementById('loading-spinner');
    const detailsTab = document.getElementById('details-tab');

    const getProjectIdFromUrl = () => {
        const path = window.location.pathname;
        const parts = path.split('/');
        return parts[parts.length - 1];
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0
        }).format(amount || 0);
    };

    const formatDate = (date) => {
        return date ? new Date(date).toLocaleDateString('id-ID') : '-';
    };

    async function renderBudgets() {
        const project_id = getProjectIdFromUrl();
        const data = await fetchProjectBudget(project_id);
        const budgets = data.budgets;

        let rawHTML = '';

        budgets.forEach(budget => {
            rawHTML += `
                <tr>
                    <td>
                        <div class="fw-semibold text-dark">
                            ${budget.budget_category}
                        </div>
                    </td>

                    <td>
                        <small class="text-muted d-block mb-1">Planned Amount</small>
                        <span class="fw-semibold text-dark">
                            ${formatCurrency(budget.planned_amount)}
                        </span>
                    </td>

                    <td>
                        <small class="text-muted d-block mb-1">Actual Amount</small>
                        <span class="fw-semibold text-primary">
                            ${formatCurrency(budget.actual_amount)}
                        </span>
                    </td>

                    <td>
                        <small class="text-muted d-block mb-1">Notes</small>
                        <span>${budget.notes || '-'}</span>
                    </td>
                </tr>
            `;
        });

        const table = `
            <table class="table align-middle">
                <thead>
                    <tr>
                        <th>Category</th>
                        <th>Planned Amount</th>
                        <th>Actual Amount</th>
                        <th>Notes</th>
                    </tr>
                </thead>
                <tbody>
                    ${rawHTML}
                </tbody>
            </table>
        `;

        renderAdditionalDetails('budget-details', budgets, table, 'No budget data available.');
    }

    async function renderMilestones() {
        const project_id = getProjectIdFromUrl();
        const data = await fetchProjectMilestone(project_id);
        const milestones = data.payload;

        let rawHTML = '';

        milestones.forEach(milestone => {
            const isCompleted = milestone.status === 'COMPLETED';
            const background = isCompleted ? 'bg-success' : 'bg-danger';
            const actual_date = milestone.actual_date ? formatDate(milestone.actual_date) : "Not Completed Yet";

            rawHTML += `
                <div class="milestone-container">
                    <div class="milestone-row d-flex justify-content-between ${background} shadow-sm fw-bold rounded" data-id="${milestone.id}">
                        <div>
                            <div class="d-flex align-items-center gap-2 mb-2">
                                <i class="bi ${isCompleted ? 'bi-check-circle-fill' : 'bi-clock-fill'}"></i>
                                <p class="mb-0">${milestone.milestone_name}</p>
                            </div>
                            <span class="small">${isCompleted ? 'Completed' : 'In Progress'}</span>
                        </div>

                        <div class="text-md-end">
                            <p><i class="bi bi-calendar-event me-1"></i>Planned: ${formatDate(milestone.target_date)}</p>
                            <p><i class="bi bi-calendar-check me-1"></i>Actual: ${actual_date}</p>
                            <small><i class="bi bi-chevron-down me-1"></i>Click to view tasks</small>
                        </div>
                    </div>

                    <div class="milestone-tasks" id="tasks-${milestone.id}" style="display:none;">
                        <h6 class="fw-bold text-dark mb-3"><i class="bi bi-list-check me-2 text-primary"></i>Milestone Tasks</h6>

                        ${
                            milestone.tasks && milestone.tasks.length > 0 ? milestone.tasks.map(task => `
                                <div class="task-row d-flex align-items-center gap-2">
                                    <i class="bi bi-check2-circle text-primary"></i>
                                    <div class="fw-semibold text-dark">
                                        ${task.task_name}
                                    </div>
                                </div>
                            `).join('')
                            : `
                                <p class="text-muted small mb-0">No tasks available.</p>
                            `
                        }
                    </div>
                </div>
            `;
        });

        renderAdditionalDetails('milestones-details', milestones, rawHTML, 'No milestones available.');

        const milestoneRows = document.querySelectorAll('.milestone-row');

        milestoneRows.forEach(row => {
            row.addEventListener('click', () => {

                const milestoneId = row.dataset.id;

                const taskContainer = document.getElementById(`tasks-${milestoneId}`);

                if (taskContainer.style.display === 'none') {
                    taskContainer.style.display = 'block';
                } else {
                    taskContainer.style.display = 'none';
                }
            });
        });
    }

    const renderProjectDetails = (project) => {

        const statusColor = {
            DRAFT: "text-bg-secondary",
            PLANNING: "text-bg-info",
            RUNNING: "text-bg-primary",
            ON_HOLD: "text-bg-warning",
            COMPLETED: "text-bg-success",
            CLOSED: "text-bg-dark"
        };

        const badgeClass = statusColor[project.status] || "text-bg-light";

        const projectId = getProjectIdFromUrl();

        const detailHTML = `
            <div class="card project-card shadow-sm">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-center mb-4">
                        <div>
                            <h5 class="fw-bold text-dark mb-1"><i class="bi bi-folder2-open text-primary me-2"></i>Project Information</h5>

                            <small class="text-muted">General project overview</small>
                        </div>
                        <span class="badge ${badgeClass} px-3 py-2">${project.status}</span>
                    </div>

                    <div class="row">
                        <div class="col-md-6">
                            <div class="project-info-item">
                                <small><i class="bi bi-upc me-1"></i>Project Code</small>
                                <strong>${project.project_code}</strong>
                            </div>

                            <div class="project-info-item">
                                <small><i class="bi bi-folder me-1"></i>Project Name</small>
                                <strong>${project.project_name}</strong>
                            </div>

                            <div class="project-info-item">
                                <small><i class="bi bi-building me-1"></i>Client</small>
                                <strong>${project.company_name || 'N/A'}</strong>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="project-info-item">
                                <small><i class="bi bi-calendar-event me-1"></i>Start Date
                                </small>
                                <strong>${formatDate(project.start_date)}</strong>
                            </div>

                            <div class="project-info-item">
                                <small><i class="bi bi-calendar-check me-1"></i>End Date</small>
                                <strong>${formatDate(project.end_date)}</strong>
                            </div>
                            
                            <div class="project-info-item">
                                <small><i class="bi bi-cash-stack me-1"></i>Contract Value</small>
                                <strong>${formatCurrency(project.contract_value)}</strong>
                            </div>
                        </div>
                    </div>
                    <div class="d-flex justify-content-end mt-3">
                        <button class="btn btn-primary btn-add-plan" onclick="window.location.href='/pages/projects/add-plan.html?project_id=${projectId}'">
                            <i class="bi bi-plus-circle me-2"></i>
                            Add Plan
                        </button>
                    </div>
                </div>
            </div>
        `;

        projectDetailContent.innerHTML = detailHTML;
        detailsTab.style.display = 'block';
    };

    const renderAdditionalDetails = (elementId, data, rawHTML, emptyMessage) => {
        const container = document.getElementById(elementId);

        if (data && data.length > 0) {
            container.innerHTML = rawHTML;
        } else {
            container.innerHTML = `
                <div class="text-center py-5">
                    <i class="bi bi-inbox text-muted"
                        style="font-size: 35px;"></i>

                    <p class="text-muted mt-2 mb-0">
                        ${emptyMessage}
                    </p>
                </div>
            `;
        }
    };

    const loadProject = async () => {

        const projectId = getProjectIdFromUrl();

        if (!projectId) {
            projectDetailContent.innerHTML = `
                <div class="alert alert-danger">
                    Project ID not found in URL.
                </div>
            `;

            loadingSpinner.style.display = 'none';
            return;
        }

        try {

            const data = await fetchProjectId(projectId);

            if (data.project) {
                renderProjectDetails(data.project);
            } else {
                projectDetailContent.innerHTML = `
                    <div class="alert alert-warning">
                        Project not found.
                    </div>
                `;
            }

        } catch (error) {

            handleAuthError(error);

            projectDetailContent.innerHTML = `
                <div class="alert alert-danger">
                    Failed to load project details: ${error.message}
                </div>
            `;

        } finally {
            loadingSpinner.style.display = 'none';
        }
    };

    loadProject();
    renderBudgets();
    renderMilestones();

});
