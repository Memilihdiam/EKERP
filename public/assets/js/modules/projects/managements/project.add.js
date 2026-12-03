import { fetchAllClientsData, fetchClientPic } from "../../procurements/clients/client.data.js";
import { post, apiEndpoints, get } from "../../../shared/api.js";

document.addEventListener('DOMContentLoaded', () => {
    const addProjectForm = document.getElementById('add-project');
    const projectNameInput = document.getElementById('project-name-input');
    const clientIdInput = document.getElementById('client-id-input');
    const clientPicInput = document.getElementById('client-pic-input');
    const startDateInput = document.getElementById('start-date-input');
    const endDateInput = document.getElementById('end-date-input');
    const contractValueInput = document.getElementById('contract-value-input');
    const statusInput = document.getElementById('status-input');

    async function renderClient(){
        const data = await fetchAllClientsData();
        const client = data.clients;

        let clientIdOption = '';
        client.forEach(item => {
            clientIdOption += `
                <option value="${item.id}">${item.company_name}</option>
            `;
        })

        clientIdInput.innerHTML = `
            <option value="">SELECT CLIENT</option>
            ${clientIdOption}
        `;
    }

    clientIdInput.addEventListener('change', async (e) => {
        e.preventDefault();

        const clientId = clientIdInput.value;
        const data = await get(apiEndpoints.clientPic(clientId));
        const pic = data.pic;

        let picOption = '';
        pic.forEach(item => {
            picOption += `
                <option value="${item.id}">${item.name}</option>
            `
        })

        clientPicInput.innerHTML = `
            <option value="">SELECT PIC</option>
            ${picOption}
        `
    })

    addProjectForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const projectData = {
            project_name: projectNameInput.value,
            client_id: clientIdInput.value,
            client_pic: clientPicInput.value,
            start_date: startDateInput.value,
            end_date: endDateInput.value,
            contract_value: contractValueInput.value,
            status: statusInput.value
        }
        
        try{
            const response = await post(apiEndpoints.addProject, projectData);

            if(response.success){
                alert(response.message);
                window.location.reload();
            }
        }catch(err){
            console.log('Error', err);
            alert(err.message);
        }
    })
    
    renderClient();
})