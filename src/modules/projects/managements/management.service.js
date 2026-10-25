const repository = require('./management.repository');
const { httpStatus } = require('../../../utils/util');
const redisClient = require('../../../config/redis');
const pool = require('../../../config/db');
const { projectCodeGenerator } = require('../../../utils/code-generator');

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

exports.addProjects = async (projectData, projectBudgetData) => {
    if(!projectData){
        const error = new Error("Field Can't Be Null");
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
        console.log(project_code);
        if(!projectData.project_code){
            projectData.project_code = project_code;
        }
        
        const project_id = await repository.addProject(projectData, connection);
        
        await repository.addProjectBudget(project_id, projectBudgetData, connection);
        
        await redisClient.del('all-projects');

        await connection.commit();
    }catch(err){
        if(connection) await connection.rollback();
        throw err;
    }finally{
        if(connection) connection.release();
    }
}