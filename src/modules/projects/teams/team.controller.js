const { httpStatus } = require("../../../utils/util");
const service = require('./team.service');

exports.getAllTeams = async (req, res) => {
    try{
        const { teams } = await service.getAllTeams();

        res.status(httpStatus.ok).json({
            success: true,
            message: 'Successfuly Fetch Data',
            teams
        })
    }catch(err){
        console.log('Error while fetch data, ', err);
        return res.status(err.statusCode || httpStatus.internalServerError).json({
            success: false,
            message: err.message || 'Internal Server Error'
        })
    }
}

exports.getAllTeamsOffDuty = async (req, res) => {
    try{
        const { teams } = await service.getAllTeamsOfDutty();
        
        res.status(httpStatus.ok).json({
            success: true,
            message: 'Successfuly Fetch Data',
            teams
        })
    }catch(err){
        console.log('Error while fetch data, ', err);
        return res.status(err.statusCode || httpStatus.internalServerError).json({
            success: false,
            message: err.message || 'Internal Server Error'
        })
    }
}

exports.getTeamDetail = async (req, res) => {
    const { id } = req.params;
    try{
        const { team, member } = await service.getTeamDetail(id);

        res.status(httpStatus.ok).json({
            success: true,
            message: 'Successfuly Fetch Data',
            team,
            member
        })
    }catch(err){
        console.log('Error while fetch data, ', err);
        return res.status(err.statusCode || httpStatus.internalServerError).json({
            success: false,
            message: err.message || 'Internal Server Error'
        })
    }
}

exports.addTeams = async (req, res) => {
    const { team_data, member_data } = req.body;
    try{
        await service.addTeams(team_data, member_data);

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