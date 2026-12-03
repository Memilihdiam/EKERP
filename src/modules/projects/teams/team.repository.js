const pool = require('../../../config/db');

exports.getAllTeam = async () => {
    const query = `
        SELECT
            t.*,
            e.name AS team_leader,
            CASE
                WHEN COUNT(p.id) = 0
                OR SUM(
                    CASE
                        WHEN p.status NOT IN ('COMPLETED', 'CANCELLED')
                        THEN 1
                        ELSE 0
                    END
                ) = 0
                THEN 'OFF DUTY'
                ELSE 'ON DUTY'
            END AS team_status
        FROM teams t
        LEFT JOIN employees e ON t.team_leader_id = e.id
        LEFT JOIN project_teams pt ON pt.team_id = t.id
        LEFT JOIN projects p ON pt.project_id = p.id
        GROUP BY t.id;
    `;
    const [rows] = await pool.execute(query);
    return rows;
}

exports.getAllTeamOffDuty = async () => {
    const query = `
        SELECT
            t.*
        FROM teams t
        WHERE NOT EXISTS (
            SELECT 1
            FROM project_teams pt
            WHERE pt.team_id = t.id
        );
    `;

    const [rows] = await pool.execute(query);
    return rows;
}

exports.getTeamDetail = async (id) => {
    const query = `
        SELECT 
            t.*,
            e.name AS team_leader
        FROM teams t
        LEFT JOIN employees e ON t.team_leader_id = e.id
        WHERE t.id = ?
    `

    const [rows] = await pool.execute(query, [id]);
    return rows[0];
}

exports.getTeamMember = async (id) => {
    const query = `
        SELECT 
            e.id,
            e.name,
            m.role_in_team,
            m.join_date,
            m.leave_date
        FROM team_members m 
        LEFT JOIN teams t ON m.team_id = t.id
        LEFT JOIN employees e ON m.employee_id = e.id
        WHERE m.is_active = true AND m.team_id = ?
    `
    const [rows] = await pool.execute(query, [id]);
    return rows;
}

exports.teamSequence = async (connection = pool) => {
    const [rows] = await connection.execute('SELECT COUNT(*) + 1 AS sequence FROM teams');
    return rows[0];
}

exports.checkMemberTeam = async(connection = pool) => {
    const [rows] = await connection.execute('SELECT * FROM team_members WHERE is_active = TRUE');
    return rows;
}

exports.createTeam = async (data, connection = pool) => {
    const { team_code, team_name, team_leader_id, description } = data;
    console.log(data);
    console.log(`${team_code} ${team_name} ${team_leader_id} ${description}`);
    const [rows] = await connection.execute('INSERT INTO teams (team_code, team_name, team_leader_id, description) VALUES (?, ?, ?, ?)', [team_code, team_name, team_leader_id, description])

    return rows.insertId;
}

exports.addTeamMembers = async (teamId, data, connection = pool) => {
    console.log(data);
    const query = 'INSERT INTO team_members (team_id, employee_id, role_in_team, join_date) VALUES ?';
    const values = data.map(item => [
        teamId,
        item.employee_id,
        item.role_in_team,
        item.join_date
    ]);

    await connection.query(query, [values]);
}