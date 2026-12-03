import { post, apiEndpoints } from "../../../shared/api.js";
import { fetchAllTeamsOff, fetchTeamDetail } from "../teams/team.data.js";

document.addEventListener('DOMContentLoaded', () => {
    const addPlan = document.getElementById('add-plan');
    const teamDisplay = document.getElementById('team-display');
    const budgetDisplay = document.getElementById('budget-display');
    const milestoneDisplay = document.getElementById('milestone-display');

    let memberData = [];

    const getProjectIdFromQuery = () => {
        const params = new URLSearchParams(window.location.search);
        return params.get('project_id');
    };

    async function renderAddTeam(isDefault = false){
        const div = document.createElement('div');
        div.classList.add("team-row");
        div.innerHTML = `
            <div class="row g-3 m-3">
                <div class="col-12">
                    <label>Team Id</label>
                    <select class="team-select form-control" id="team-id"></select>
                </div>
            </div>
        `;

        let teamOption = '';

        const data = await fetchAllTeamsOff();
        data.forEach(team => {
            teamOption += `
                <option value="${team.id}">${team.team_name}</option>
            `
        })
        
        teamDisplay.appendChild(div);

        const teamIdOption = document.getElementById('team-id')
        teamIdOption.innerHTML = `
            <option value="">SELECT TEAM</option>
            ${teamOption}
        `;

        const teamSelect = document.querySelector('.team-select');

        teamSelect.addEventListener('change', async () => {
            const teamId = teamSelect.value;

            if (!teamId) {
                return;
            }

            try {
                const response = await fetchTeamDetail(teamId);
                const members = response.member || [];

                renderAssignedTo(members);
            } catch (error) {
                console.error(error);
            }
        });

        let assignedOption = '';
        memberData.forEach(member => {
            assignedOption += `
                <option value="${member.id}">${member.name}</option>
            `
        })

        document.querySelector('.assigned-to').innerHTML = `
            <option value="">SELECT MEMBER</option>
            ${assignedOption}
        `
    }


    function renderAssignedTo(members) {
        memberData = members;
        document.querySelectorAll('.assigned-to').forEach(select => {
            select.innerHTML = `<option value="">SELECT MEMBER</option>`;

            memberData.forEach(member => {
                select.innerHTML += `
                    <option value="${member.id}">
                        ${member.name}
                    </option>
                `;
            });
        });
    }

    function renderAddBudget(isDefault = false) {
        const div = document.createElement('div');
        div.classList.add("budget-row");
        div.innerHTML = `
            ${isDefault ? "" : `<button type="button" class="btn btn-danger text-white fw-bold remove-budget-form"><i class="bi bi-dash-lg"></i></button>`}
            <div class="row g-3 m-3">
                <div class="col-12">
                    <label>Budget Category</label>
                    <select id="budget_category" class="budget_category form-control" required>
                        <option value="">Select Category</option>
                        <option value="MATERIAL">Material</option>
                        <option value="LABOR">Labor</option>
                        <option value="VENDOR">Vendor</option>
                        <option value="TRANSPORT">Transport</option>
                        <option value="OPERATIONAL">Operational</option>
                        <option value="OTHER">Other</option>
                    </select>
                </div>
            </div>
            <div class="row g-3 m-3">
                <div class="col-12">
                    <label>Planned Amount</label>
                    <input type="number" id="planned_amount" class="planned_amount form-control" placeholder="Planned Amount" required>
                </div>
            </div>
            <div class="row g-3 m-3">
                <div class="col-12">
                    <label>Notes</label>
                    <textarea id="note" class="note form-control" placeholder="Note" required></textarea>
                </div>
            </div>
        `
        return div;
    }

    function renderAddMilestone(isDefault = false) {
        const div = document.createElement("div");
        div.classList.add("milestone-row");

        div.dataset.tempId = crypto.randomUUID();

        div.innerHTML = `
            ${isDefault ? "" : `<button type="button" class="btn btn-danger text-white remove-milestone-form"><i class="bi bi-dash-lg"></i>Hapus Milestone</button>`}

            <div class="bg-success text-white rounded p-3 mb-3">
                <div class="row g-3">
                    <div class="col-md-6">
                        <label>Milestone Name</label>
                        <input type="text" class="milestone-name form-control" placeholder="Milestone Name"required>
                    </div>

                    <div class="col-md-6">
                        <label>Target Date</label>
                        <input type="date" class="target-date form-control" required>
                    </div>
                </div>
            </div>

            <div class="task-container border rounded p-3 mb-4">
                <h6>Tasks</h6>
                <div class="task-list"></div>

                <button type="button" class="btn btn-outline-primary add-task-form mt-2">+ Add Task</button>
            </div>
        `;

        div.querySelector(".task-list").appendChild(renderAddTask(true));

        return div;
    }

    function renderAddTask(isDefault = false) {
        const div = document.createElement("div");
        div.classList.add("task-row", "border", "rounded", "p-3", "mb-3");

        div.dataset.tempId = crypto.randomUUID();

        div.innerHTML = `
            ${isDefault ? "" : `<button type="button" class="btn btn-sm btn-danger remove-task-form mb-3">Hapus Task</button>`}

            <div class="row g-3">
                <div class="col-md-6">
                    <label>Task Name</label>
                    <input type="text" class="task-name form-control" placeholder="Task Name" required>
                </div>

                <div class="col-md-6">
                    <label>Assigned To</label>
                    <select class="assigned-to form-control"></select>
                </div>

                <div class="col-12">
                    <label>Description</label>
                    <textarea class="task-description form-control" placeholder="Task Description"></textarea>
                </div>

                <div class="col-md-6">
                    <label>Priority</label>
                    <select class="task-priority form-control" required>
                        <option value="LOW">Low</option>
                        <option value="MEDIUM" selected>Medium</option>
                        <option value="HIGH">High</option>
                        <option value="URGENT">Urgent</option>
                    </select>
                </div>

                <div class="col-md-6">
                    <label>Start Date</label>
                    <input type="date" class="start-date form-control" required>
                </div>

                <div class="col-md-12">
                    <label>Due Date</label>
                    <input type="date" class="due-date form-control" required>
                </div>
            </div>

            <div class="subtask-container mt-3 ps-3 border-start">
                <h6>Subtasks</h6>
                <div class="subtask-list"></div>

                <button type="button" class="btn btn-sm btn-outline-secondary add-subtask-form">+ Add Subtask
                </button>
            </div>
        `;

        const assignedSelect = div.querySelector('.assigned-to');

        memberData.forEach(member => {
            assignedSelect.innerHTML += `
                <option value="${member.id}">
                    ${member.name}
                </option>
            `;
        });

        return div;
    }



    function renderBudgetDisplay() {
        budgetDisplay.innerHTML = "";

        budgetDisplay.appendChild(renderAddBudget(true));

        const addBudgetButton = document.createElement("button");

        addBudgetButton.type = "button";
        addBudgetButton.id = "add-budget-form";
        addBudgetButton.className = "btn btn-primary mb-3";
        addBudgetButton.textContent = "+ Add Other Budget";

        budgetDisplay.appendChild(addBudgetButton);

        addBudgetButton.addEventListener("click", () => {
            const newBudgetForm = renderAddBudget(false);

            budgetDisplay.insertBefore(newBudgetForm, addBudgetButton);
        });

        budgetDisplay.addEventListener("click", (event) => {
            const removeButton = event.target.closest(".remove-budget-form");

            if (!removeButton) return;

            const budgetRow = removeButton.closest(".budget-row");

            if (budgetRow && budgetRow !== budgetDisplay.querySelector(".budget-row")) {
                budgetRow.remove();
            }
        });
    }

    function renderAddSubtask() {
        const div = renderAddTask(false);

        div.classList.add("subtask-row");
        div.querySelector(".subtask-container")?.remove();

        return div;
    }

    function renderMilestoneDisplay() {
        milestoneDisplay.innerHTML = "";

        const addMilestoneButton = document.createElement("button");
        addMilestoneButton.type = "button";
        addMilestoneButton.id = "add-milestone-form";
        addMilestoneButton.className = "btn btn-primary mb-3";
        addMilestoneButton.textContent = "+ Add Milestone";

        milestoneDisplay.appendChild(renderAddMilestone(true));
        milestoneDisplay.appendChild(addMilestoneButton);

        milestoneDisplay.addEventListener("click", (event) => {
            const button = event.target.closest("button");
            if (!button) return;

            if (button.id === "add-milestone-form") {
                milestoneDisplay.insertBefore(
                    renderAddMilestone(false),
                    addMilestoneButton
                );
                return;
            }

            const milestone = button.closest(".milestone-row");

            if (button.classList.contains("remove-milestone-form")) {
                if (milestone !== milestoneDisplay.querySelector(".milestone-row")) {
                    milestone.remove();
                }
                return;
            }

            if (button.classList.contains("add-task-form")) {
                milestone.querySelector(".task-list")
                    .appendChild(renderAddTask(false));
                return;
            }

            if (button.classList.contains("remove-task-form")) {
                const task = button.closest(".task-row");
                const list = task.parentElement;

                if (list.querySelectorAll(":scope > .task-row").length > 1) {
                    task.remove();
                }
                return;
            }

            if (button.classList.contains("add-subtask-form")) {
                const task = button.closest(".task-row");

                task.querySelector(".subtask-list")
                    .appendChild(renderAddSubtask());
                return;
            }

            if (button.classList.contains("remove-subtask-form")) {
                button.closest(".subtask-row")?.remove();
            }
        });
    }

    addPlan.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const projectId = getProjectIdFromQuery();
        const budgetInput = document.querySelectorAll('.budget-row');
        const milestoneInput = document.querySelectorAll('.milestone-row');
        const taskInput = document.querySelectorAll('.task-row');

        const budgetData = [];

        budgetInput.forEach(row => {
            const budget = {
                project_id: projectId,
                budget_category: row.querySelector(".budget_category").value || null,
                planned_amount: parseFloat(row.querySelector('.planned_amount').value || 0),
                note: row.querySelector('.note').value || null
            }

            budgetData.push(budget);
        })

        function collectTask(row) {
            return {
                task_name: row.querySelector('.task-name').value,
                description: row.querySelector('.task-description').value,
                assigned_to: row.querySelector('.assigned-to').value || null,
                priority: row.querySelector('.task-priority').value,
                start_date: row.querySelector('.start-date').value,
                due_date: row.querySelector('.due-date').value,

                subtasks: Array.from(
                    row.querySelector('.subtask-list')?.children || []
                )
                    .filter(child => child.classList.contains('subtask-row'))
                    .map(collectTask)
            };
        }

        const milestoneData = Array.from(
            document.querySelectorAll('#milestone-display > .milestone-row')
        ).map(row => ({
            project_id: projectId,
            temp_id: row.dataset.tempId,
            milestone_name: row.querySelector('.milestone-name').value,
            target_date: row.querySelector('.target-date').value || null,

            tasks: Array.from(
                row.querySelector('.task-list').children
            )
                .filter(child => child.classList.contains('task-row'))
                .map(collectTask)
        }));

        const teamData = {
            project_id: projectId,
            team_id: document.querySelector('.team-select').value
        }

        const payload = {
            budgetData,
            milestoneData,
            teamData
        }
        console.log(payload);

        try {
            const response = await post(apiEndpoints.addProjectPlan, payload);
            if (response.success === true) {
                alert(response.message);
                window.location.href = '/pages/projects/project-list.html';
            }
        } catch (err) {
            console.log(err);
            alert(err.message);
        }
    })

    renderBudgetDisplay();
    renderMilestoneDisplay();
    renderAddTeam();
})