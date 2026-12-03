const pool = require("../../../config/db");
const redisClient = require("../../../config/redis");
const { teamCode } = require("../../../utils/code-generator");
const { httpStatus } = require("../../../utils/util");
const repository = require('./team.repository');

exports.getAllTeams = async () => {
    const cachedKey = 'all-teams';
    const cachedEx = 3600;

    const cacheData = await redisClient.get(cachedKey);
    if(cacheData){
        return { teams: JSON.parse(cacheData) };
    }

    const teams = await repository.getAllTeam();
    if(teams.length === 0){
        return {teams: []}
    }

    await redisClient.set(cachedKey, JSON.stringify(teams), 'EX', cachedEx);
    return { teams };
}

exports.getAllTeamsOfDutty = async () => {
    const cachedKey = 'teams-offduty';
    const cachedEx = 3600;

    const cacheData = await redisClient.get(cachedKey);
    if(cacheData){
        return { teams: JSON.parse(cacheData) };
    }

    const teams = await repository.getAllTeamOffDuty();
    if(teams.length === 0){
        return {teams: []}
    }

    await redisClient.set(cachedKey, JSON.stringify(teams), 'EX', cachedEx);
    return { teams };
}

exports.getTeamDetail = async (teamId) => {
    if(!teamId){
        const error = new Error("ID Parameter Missing");
        error.statusCode = httpStatus.badRequest;
        throw error;
    }

    const cachedKey = `team-detail:${teamId}`;
    const cachedEx = 3600;

    const cacheData = await redisClient.get(cachedKey);
    if(cacheData){
        return JSON.parse(cacheData);
    }

    const team = await repository.getTeamDetail(teamId);
    if(!team){
        const error = new Error('ID Not Found');
        error.statusCode = httpStatus.notFound;
        throw error;
    }

    const member = await repository.getTeamMember(teamId);
    if(member.length === 0){
        member = [];
    }

    const payload = {
        team,
        member
    }

    await redisClient.set(cachedKey, JSON.stringify(payload), 'EX', cachedEx);
    return payload;
}

exports.addTeams = async (team_data, member_data) => {
    if(!team_data || !member_data){
        const error = new Error("Field Can't Be Null");
        error.statusCode = httpStatus.badRequest;
        throw error;
    }

    let connection;
    try{
        connection = await pool.getConnection();
        await connection.beginTransaction();

        const sequence = await repository.teamSequence(connection);
        
        const team_code = teamCode(sequence.sequence);
        team_data.team_code = team_code;

        if (!team_data.team_leader_id) {
            const error = new Error("Please Select a Team Leader!");
            error.statusCode = httpStatus.badRequest;
            throw error;
        }

        const totalLeader = member_data.filter(member => {
            return member.role_in_team === 'LEADER';
        }).length;

        if (totalLeader !== 1) {
            const error = new Error('A team must have exactly one Leader!');
            error.statusCode = httpStatus.badRequest;
            throw error;
        }

        const leader = member_data.find(member => {
            return member.role_in_team === 'LEADER';
        });

        if (String(leader.employee_id) !== String(team_data.team_leader_id)) {
            const error = new Error('Team Leader ID does not match member data!');
            error.statusCode = httpStatus.badRequest;
            throw error;
        }

        const existingMembers = await repository.checkMemberTeam(connection);

        const existingMemberIds = new Set(existingMembers.map(member => String(member.employee_id)));

        const duplicatedMembers = member_data.filter(member => {
            return existingMemberIds.has(String(member.employee_id));
        });

        if (duplicatedMembers.length > 0) {
            const error = new Error('Some employees already belong to an active team!');
            error.statusCode = httpStatus.badRequest;
            throw error;
        }
        
        const team_id = await repository.createTeam(team_data, connection);
        
        await repository.addTeamMembers(team_id, member_data, connection);

        await connection.commit();
    }catch(err){
        if(connection) await connection.rollback();
        throw err;
    }finally{
        if(connection) connection.release();
    }
}