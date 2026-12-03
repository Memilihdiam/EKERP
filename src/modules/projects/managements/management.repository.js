const pool = require('../../../config/db');

exports.findAllProjects = async () => {
    const [rows] = await pool.execute(`
        SELECT
            p.*,
            c.company_name,
            c.company_email,
            c.company_number
        FROM projects p
        LEFT JOIN clients c ON p.client_id = c.id
    `)
    return rows;
}

exports.findProjectsById = async (id) => {
    const query = `
        SELECT
            p.*,
            c.company_name,
            c.company_email,
            c.company_number
        FROM projects p
        LEFT JOIN clients c ON p.client_id = c.id
        WHERE p.id = ?
    `;

    const [rows] = await pool.execute(query, [id]);
    return rows[0];
}

exports.findProjectBudgets = async (projectId) => {
    const [rows] = await pool.execute('SELECT * FROM project_budgets WHERE project_id = ?', [projectId]);
    return rows;
}

exports.findProjectMilestones = async (projectId) => {
    const [rows] = await pool.execute('SELECT * FROM project_milestones WHERE project_id = ?', [projectId]);
    return rows;
}

exports.findProjectTasks = async (projectId) => {
    const [rows] = await pool.execute('SELECT * FROM project_tasks WHERE project_id = ?', [projectId]);
    return rows;
}

exports.nextProjectSequence = async (year, month, connection = pool) => {
    const query = `
        SELECT
            COUNT(*) + 1 AS sequence
        FROM projects WHERE MONTH(created_at) = ? AND YEAR(created_at) = ?
    `;
    const [rows] = await connection.execute(query, [month, year]);
    return rows[0];
}

exports.addProject = async (data, connection = pool) => {
    const { project_code, project_name, internal_pic, client_id, client_pic, start_date, end_date, contract_value, status } = data;
    const [rows] = await connection.execute(
        'INSERT INTO projects (project_code, project_name, internal_pic, client_id, client_pic, start_date, end_date, contract_value, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [project_code, project_name, internal_pic, client_id, client_pic, start_date, end_date, contract_value, status]
    )

    return rows.insertId;
}

exports.addProjectBudget = async (data, connection = pool) => {
    const query = `INSERT INTO project_budgets (project_id, budget_category, planned_amount, notes) VALUES ?`;
    const values = data.map(item => [
        item.project_id,
        item.budget_category,
        item.planned_amount,
        item.notes
    ])

    const [rows] = await connection.query(query, [values]);
    return rows.insertId;
}

exports.addProjectCost = async (costData, connection = pool) => {
    const query = 'INSERT INTO project_costs (project_id, source_type, source_id, cost_category, amount, transaction_date, notes) VALUES ?';
    const values = costData.map(item => [
        item.project_id,
        item.source_type,
        item.source_id,
        item.cost_category,
        item.amount,
        item.transaction_date,
        item.notes
    ])

    await connection.query(query, [values]);
}


exports.addProjectMilestone = async (milestoneData, connection = pool) => {
    const dataArray = Array.isArray(milestoneData)
        ? milestoneData
        : [milestoneData];

    const milestoneIds = [];
    let previousId = null;

    for (let i = 0; i < dataArray.length; i++) {
        const item = dataArray[i];

        const parentMilestoneId = i === 0 ? null : previousId;

        const query = `INSERT INTO project_milestones (project_id, parent_milestone_id, milestone_name, target_date, actual_date) VALUES (?, ?, ?, ?, ?)`;

        const values = [
            item.projectId || item.project_id,
            parentMilestoneId,
            item.milestone_name,
            item.target_date || null,
            item.actual_date || null
        ];

        const [result] = await connection.query(query, values);

        previousId = result.insertId;

        milestoneIds.push({temp_id: item.temp_id, milestone_id: result.insertId});
    }

    return milestoneIds;
};

exports.addProjectTasks = async (taskData, connection = pool) => {
    const dataArray = Array.isArray(taskData) ? taskData : [taskData];
    
    let previousId = null;

    for (let i = 0; i < dataArray.length; i++) {
        const item = dataArray[i];
        
        const parentTaskId = i === 0 ? null : previousId;

        const query = `
            INSERT INTO project_tasks 
            (project_id, milestone_id, parent_task_id, task_name, description, assigned_to, priority, start_date, due_date) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        const values = [
            item.projectId || item.project_id,
            item.milestone_id,
            parentTaskId,
            item.task_name,
            item.description,
            item.assigned_to,
            item.priority,
            item.start_date,
            item.due_date
        ];

        const [result] = await connection.query(query, values);
        
        previousId = result.insertId;
    }

    return previousId;
}

exports.projectTeams = async (projectId, teamId, connection = pool) => {
    await connection.execute('INSERT INTO project_teams (project_id, team_id) VALUES (?, ?)', [projectId, teamId]);
}

exports.annualProjectBudget = async (budgetId, annualBudget, connection = pool) => {
    await connection.execute(`UPDATE project_budgets SET annual_budget = ? WHERE budget_id = ?`, [annualBudget, budgetId]);
}
