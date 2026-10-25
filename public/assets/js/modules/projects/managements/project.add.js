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
    
    const addBudget = document.getElementById('add-budget');
    const budgetDisplay = document.getElementById('budget-display');
    
    function renderAddBudget(){
        const div = document.createElement('div');
        div.classList.add("budget-row");
        div.innerHTML = `
            <div class="row g-3 m-3">
                <div class="col-12">
                    <label>Budget Category</label>
                    <select id="budget_category" class="budget_category form-control" required>
                        <option value="">Select Category</option>
                        <option value="MATERIAL">Material</option>
                        <option value="LABOR">Labor</option>
                        <option value="VENDOR">Vendor</option>
                        <option value="TRANSPORT">Transport</option>
                        <option value="OPERATIONAL">Operational</option>
                        <option value="OTHER">Other</option>
                    </select>
                </div>
            </div>
            <div class="row g-3 m-3">
                <div class="col-6">
                    <label>Planned Amount</label>
                    <input type="number" id="planned_amount" class="planned_amount form-control" placeholder="Planned Amount" required>
                </div>
                <div class="col-6">
                    <label>Actual Amount</label>
                    <input type="number" id="actual_amount" class="actual_amount form-control" placeholder="Actual Amount" required>
                </div>
            </div>
            <div class="row g-3 m-3">
                <div class="col-12">
                    <label>Notes</label>
                    <textarea id="note" class="note form-control" placeholder="Note" required></textarea>
                </div>
            </div>
        `
        
        return div;
    }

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

    addBudget.addEventListener('click', () => {
        const budgetForm = renderAddBudget();
        
        budgetDisplay.append(budgetForm);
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

        const projectBudgetData = [];
        const budgetInput = document.querySelectorAll('.budget-row');

        budgetInput.forEach(row => {
            const budget = {
                budget_category: row.querySelector(".budget_category").value || null,
                planned_amount: parseFloat(row.querySelector('.planned_amount').value || 0),
                actual_amount: parseFloat(row.querySelector('.actual_amount').value || 0),
                note: row.querySelector('.note').value || null
            }

            projectBudgetData.push(budget);
        })

        
        const payload = {
            projectData,
            projectBudgetData
        }

        console.log(projectBudgetData);
        console.log(payload)

        
        try{
            const response = await post(apiEndpoints.addProject, payload);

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