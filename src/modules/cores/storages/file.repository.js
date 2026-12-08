const pool = require('../../../config/db');

/**
 * Get employee by ID to check profile picture or details
 */
exports.findEmployeeById = async (employeeId) => {
    const [rows] = await pool.execute('SELECT id, name, image_path FROM employees WHERE id = ?', [employeeId]);
    return rows[0];
};

/**
 * Update employee profile picture path in database
 */
exports.updateEmployeeProfilePicture = async (employeeId, profilePicturePath, connection = pool) => {
    await connection.execute('UPDATE employees SET image_path = ? WHERE id = ?', [profilePicturePath, employeeId]);
};