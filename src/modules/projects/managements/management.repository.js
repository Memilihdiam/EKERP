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
    `;

    const [rows] = await pool.execute(query, [id]);
    return rows[0];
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

exports.addProjectBudget = async (projectId, data, connection = pool) => {
    const query = `INSERT INTO project_budgets (project_id, budget_category, planned_amount, actual_amount, notes) VALUES ?`;
    const values = data.map(item => [
        projectId,
        item.budget_category,
        item.planned_amount,
        item.actual_amount,
        item.notes
    ])

    await connection.query(query, [values]);
}