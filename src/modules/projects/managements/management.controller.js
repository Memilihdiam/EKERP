const { httpStatus } = require("../../../utils/util");
const service = require('./management.service');

exports.getAllProjects = async (req, res) => {
    try{
        const { projects } = await service.findAllProject();

        res.status(httpStatus.ok).json({
            succees: true,
            message: 'Successfuly Fetch Data',
            projects
        })
    }catch(err){
        console.log('Error while fetch all projects, ',err);
        return res.status(err.statusCode || httpStatus.internalServerError).json({
            success: false,
            message: err.message || 'Internal Server Error'
        })
    }
}

exports.getProjectDetail = async (req, res) => {
    const {id} = req.params;
    try{
        const { project } = await service.findProjectById(id);

        res.status(httpStatus.ok).json({
            success: true,
            message: 'Successfuly Fetch Data',
            project
        })
    }catch(err){
        console.log('Error while fetch project detail, ', err);
        return res.status(err.statusCode || httpStatus.internalServerError).json({
            success: false,
            message: err.message || 'Internal Server Error'
        })
    }
}

exports.findProjectBudgets = async (req, res) => {
    const { id } = req.params;
    try{
        const { budgets } = await service.findProjectBudgets(id);

        res.status(httpStatus.ok).json({
            success: true,
            message: 'Successfuly Fetch Data',
            budgets
        })
    }catch(err){
        console.log('Error while fetch data, ', err);
        return res.status(err.statusCode || httpStatus.internalServerError).json({
            success: false,
            message: err.message || 'Internal Server Error'
        })
    }
}

exports.findProjectMilestones = async (req, res) => {
    const { id } = req.params;
    try{
        const payload  = await service.findProjectMilestones(id);

        res.status(httpStatus.ok).json({
            success: true,
            message: 'Successfuly Fetch Data',
            payload
        })
    }catch(err){
        console.log('Error while fetch data, ', err);
        return res.status(err.statusCode || httpStatus.internalServerError).json({
            success: false,
            message: err.message || 'Internal Server Error'
        })
    }
}

exports.addProjects = async (req, res) => {
    const { id } = req.user;
    const projectData = req.body;
    try{
        if(!projectData.internal_pic){
            projectData.internal_pic = id;
        }


        await service.addProjects(projectData);
        res.status(httpStatus.created).json({
            success: true,
            message: 'Successfuly Created Data'
        })
    }catch(err){
        console.log('Error while created data, ', err);
        return res.status(err.statusCode || httpStatus.internalServerError).json({
            success: false,
            message: err.message || 'Internal Server Error'
        })
    }
}

exports.addProjectPlan = async (req, res) => {
    const { id } = req.user;
    const { budgetData, milestoneData, teamData } = req.body;

    try {
        if (Array.isArray(budgetData)) {
            budgetData.forEach(item => {
                if (!item.applyer_id) {
                    item.applyer_id = id;
                }
            });
        }

        await service.addProjectPlan({ budgetData, milestoneData, teamData });

        return res.status(httpStatus.created).json({
            success: true,
            message: 'Successfuly Created Data'
        });
    } catch (err) {
        console.log('Error while create data, ', err);
        return res.status(err.statusCode || httpStatus.internalServerError).json({
            success: false,
            message: err.message || 'Internal Server Error'
        });
    }
};

exports.addProjectBudgets = async (req, res) => {
    const { id } = req.user;
    const budgetData = req.body;
    try{
        if(!budgetData.applyer_id){
            budgetData.applyer_id = id;
        }

        await service.addProjectBudget(budgetData);
        res.status(httpStatus.created).json({
            success: true,
            message: 'Successfuly Created Data'
        })
    }catch(err){
        console.log('Error while create data, ', err);
        return res.status(err.statusCode || httpStatus.internalServerError).json({
            success: false,
            message: err.message || 'Internal Server Error'
        })
    }
}

exports.addProjectMilestones = async (req, res) => {
    const { id } = req.user;
    const milestoneData = req.body;
    try{
        await service.addProjectMilestones(milestoneData);
        res.status(httpStatus.created).json({
            success: true,
            message: 'Successfuly Fetch Data'
        })
    }catch(err){
        console.log('Error while create data, ', err);
        return res.status(err.statusCode || httpStatus.internalServerError).json({
            success: false,
            message: err.message || 'Internal Server Error'
        })
    }
}

exports.addProjectTasks = async (req, res) => {
    const { id } = req.user;
    const taskData = req.body;
    try{
        await service.addProjectTasks(taskData);
        res.status(httpStatus.created).json({
            success: true,
            message: 'Successfuly Created Data'
        })
    }catch(err){
        console.log('Error while created data, ', err);
        return res.status(err.statusCode || httpStatus.internalServerError).json({
            success: false,
            message: err.message || 'Internal Server Error'
        })
    }
}