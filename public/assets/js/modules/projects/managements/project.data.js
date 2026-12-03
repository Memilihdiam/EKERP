import { get, apiEndpoints } from "../../../shared/api.js";

export async function fetchAllProjects(){
    const response = await get(apiEndpoints.allProject);
    return response;
}

export async function fetchProjectId(id){
    const response = await get(apiEndpoints.detailProject(id));
    return response;
}

export async function fetchProjectBudget(projectId){
    const response = await get(apiEndpoints.projectBudgets(projectId));
    return response;
}

export async function fetchProjectMilestone(projectId){
    const response = await get(apiEndpoints.projectMilestones(projectId));
    return response;
}