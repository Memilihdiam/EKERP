import { get, apiEndpoints } from "../../../shared/api.js";

export async function fetchAllTeams(){
    const request = await get(apiEndpoints.getAllTeams);
    return request.teams;
}

export async function fetchAllTeamsOff(){
    const request = await get(apiEndpoints.getAllTeamsOff);
    return request.teams;
}

export async function fetchTeamDetail(id){
    const request = await get(apiEndpoints.getTeamDetail(id));
    return request;
}