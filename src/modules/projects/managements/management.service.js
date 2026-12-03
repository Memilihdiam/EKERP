const pool = require('../../../config/db');
const redisClient = require('../../../config/redis');
const repository = require('./management.repository');
const approvRepository= require('../../cores/approvals/approval.repository');
const { httpStatus, approval_reference_type } = require('../../../utils/util');
const { projectCodeGenerator } = require('../../../utils/code-generator');
const { withTransaction } = require('../../../utils/transaction-helper');

exports.findAllProject = async () => {
    const cachedKey = 'all-projects';
    const cachedEx = 3600;

    try{
        const cacheData = await redisClient.get(cachedKey);
        if(cacheData){
            return { projects: JSON.parse(cacheData) };
        }

        const projects = await repository.findAllProjects();
        if(projects.length === 0){
            return { projects: [] };
        }

        await redisClient.set(cachedKey, JSON.stringify(projects), 'EX', cachedEx);
        return { projects };
    }catch(err){
        throw err;
    }
}

exports.findProjectById = async (id) => {
    if(!id){
        const error = new Error('Id Not Found');
        error.statusCode = httpStatus.notFound;
        throw error;
    };

    const cachedKey = `project-detail:${id}`;
    const cachedEx = 3600;

    try{
        const cacheData = await redisClient.get(cachedKey);
        if(cacheData){
            return { project: JSON.parse(cacheData) };
        }

        const project = await repository.findProjectsById(id);
        
        await redisClient.set(cachedKey, JSON.stringify(project), 'EX', cachedEx);
        return { project };
    }catch(err){
        throw err;
    }
}

exports.findProjectBudgets = async (projectId) => {
    if(!projectId){
        const error = new Error('Id Not Found');
        error.statusCode = httpStatus.badRequest;
        throw error;
    }

    const cachedKey = `project-budget:${projectId}`;
    const cachedEx = 3600;

    const cacheData = await redisClient.get(cachedKey);
    if(cacheData){
        return { budgets: JSON.parse(cacheData) };
    }

    const budgets = await repository.findProjectBudgets(projectId);
    if(budgets.length === 0){
        return {budgets: []};
    }

    await redisClient.set(cachedKey, JSON.stringify(budgets), 'EX', cachedEx);
    return { budgets };
}

exports.findProjectMilestones = async (projectId) => {
    if(!projectId){
        const error = new Error('Id Not Found');
        error.statusCode = httpStatus.badRequest;
        throw error;
    }

    const cachedKey = `project-milestone:${projectId}`;
    const cachedEx = 3600;

    const cacheData = await redisClient.get(cachedKey);
    if(cacheData){
        return JSON.parse(cacheData);
    }

    const milestones = await repository.findProjectMilestones(projectId);
    const tasks = await repository.findProjectTasks(projectId);

    const payload = milestones.map((milestone) => ({
        ...milestone,
        tasks: tasks.filter((task) => task.milestone_id === milestone.id)
    }))

    await redisClient.set(cachedKey, JSON.stringify(payload), 'EX', cachedEx);

    return payload
}

exports.addProjects = async (projectData) => {
    if(!projectData || !projectData.project_name || !projectData.client_id){
        const error = new Error("Insufficient Required Field For Data");
        error.statusCode = httpStatus.badRequest;
        throw error;
    }

    const year = new Date().getFullYear();
    const month = new Date().getMonth() + 1;

    let connection;
    try{
        connection = await pool.getConnection();
        await connection.beginTransaction();

        const project_sequence = await repository.nextProjectSequence(year, month, connection);
        
        const project_code = projectCodeGenerator(month, year, project_sequence.sequence);
        if(!projectData.project_code){
            projectData.project_code = project_code;
        }
        
        await repository.addProject(projectData, connection);
        
        await connection.commit();
        
        await redisClient.del('all-projects');
    }catch(err){
        if(connection) await connection.rollback();
        throw err;
    }finally{
        if(connection) connection.release();
    }
}

exports.addProjectPlan = async ({ budgetData, milestoneData, teamData }) => {
    return await withTransaction(async (connection) => {
        if (budgetData && budgetData.length > 0) {
            await exports.addProjectBudget(budgetData, connection);
        }

        if (milestoneData && milestoneData.length > 0) {
            const milestones = await exports.addProjectMilestones(milestoneData, connection);
            const milestoneIdMap = new Map(
                milestones.map(item => [item.temp_id, item.milestone_id])
            );

            for (const milestone of milestoneData) {
                const milestoneId = milestoneIdMap.get(milestone.temp_id);
                const tasks = (milestone.tasks || []).map(task => ({
                    ...task,
                    project_id: task.project_id || milestone.project_id,
                    milestone_id: milestoneId
                }));

                if (tasks.length > 0) {
                    await exports.addProjectTasks(tasks, connection);
                }
            }
        }

        if (teamData && teamData.project_id && teamData.team_id) {
            await exports.addProjectTeam(teamData.project_id, teamData.team_id, connection);
        }
    });
};

exports.addProjectBudget = async (budgetData, connection = null) => {
    if(!budgetData){
        const error = new Error("Insufficient Required Field For Data");
        error.statusCode = httpStatus.badRequest;
        throw error;
    }

    return await withTransaction(async (conn) => {
        const budget_id = await repository.addProjectBudget(budgetData, conn);

        const approval_data = budgetData.map(item => ({
            reference_type: approval_reference_type.projectBudget,
            reference_id: budget_id,
            applyer_id: item.applyer_id,
            note: item.note
        }));

        await approvRepository.addApproval(approval_data, conn);

        const projectIds = [...new Set(budgetData.map(item => item.project_id).filter(Boolean))];
        for (const projectId of projectIds) {
            await redisClient.del(`project-budget:${projectId}`);
        }

        return budget_id;
    }, connection);
}

exports.addProjectMilestones = async (milestoneData, connection = null) => {
    if (!milestoneData || !Array.isArray(milestoneData) || milestoneData.length === 0) {
        const error = new Error("Field Can't Be Null or Empty");
        error.statusCode = httpStatus.BAD_REQUEST || 400;
        throw error;
    }

    return await withTransaction(async (conn) => {
        const milestoneIds = await repository.addProjectMilestone(milestoneData, conn);

        const projectId = milestoneData[0].projectId || milestoneData[0].project_id;
        if (projectId) {
            await redisClient.del(`project-milestone:${projectId}`);
        }

        return milestoneIds;
    }, connection);
};

exports.addProjectTasks = async (taskData, connection = null) => {
    if (!taskData || !Array.isArray(taskData) || taskData.length === 0) {
        const error = new Error("Field Can't Be Null or Empty");
        error.statusCode = httpStatus.BAD_REQUEST || 400;
        throw error;
    }

    return await withTransaction(async (conn) => {
        const lastTaskId = await repository.addProjectTasks(taskData, conn);

        const projectId = taskData[0].projectId || taskData[0].project_id;
        if (projectId) {
            await redisClient.del(`project-task:${projectId}`);
            await redisClient.del(`project-milestone:${projectId}`);
        }

        return lastTaskId;
    }, connection);
};

exports.addProjectTeam = async (projectId, teamId, connection = null) => {
    if(!projectId || !teamId){
        const error = new Error("Missing Paramater Project Id or Team Id");
        error.statusCode = httpStatus.badRequest;
        throw error;
    }

    return await withTransaction(async (conn) => {
        await repository.projectTeams(projectId, teamId, conn);
    }, connection);
}