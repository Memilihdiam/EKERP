import { fetchAllProjects } from "./project.data.js";
import { fetchReviewData } from "../../dashboards/dashboard.data.js";

document.addEventListener('DOMContentLoaded', () => {
    const tableBody = document.getElementById('table-body');
    const searchInput = document.getElementById('search-input');
    let storeData = [];

    searchInput.addEventListener('input', () => {
        const searchTerm = searchInput.value.toLowerCase();
        const filteredData = storeData.filter(data => {
            return (
                data.project_code.toLowerCase().includes(searchTerm) ||
                data.project_name.toLowerCase().includes(searchTerm) ||
                data.company_name.toLowerCase().includes(searchTerm) ||
                data.status.toLowerCase().includes(searchTerm)
            );
        });
        renderTableProjects(filteredData);
    })

    function renderTableProjects(data){
        let tableRowHTML = '';
        
        if(data.length === 0){
            tableRowHTML = `<tr><td col-span="11 text-center">No Data Yet</td></tr>`
        }else{
            let no = 1;
            data.forEach(item => {
                tableRowHTML += `
                    <tr data-id="${item.id}" class="project-row">
                        <td>${no++}</td>
                        <td>${item.project_code}</td>
                        <td>${item.project_name}</td>
                        <td>${item.company_name}</td>
                        <td>${new Date(item.start_date).toLocaleDateString('id-ID')}</td>
                        <td>${new Date(item.end_date).toLocaleDateString('id-ID')}</td>
                        <td>${item.status}</td>
                    </tr>
                `;
            })
        }

        tableBody.innerHTML = tableRowHTML;
    }

    async function initialRender(){
        const data = await fetchAllProjects();
        storeData = data.projects;
        renderTableProjects(storeData);
        renderProjectTotal();
    }

    tableBody.addEventListener('click', (e) => {
        const row = e.target.closest('tr.project-row');
        if (!row) return;

        // Prevent navigation if a button inside the row was clicked
        if (e.target.closest('button')) {
            return;
        }

        const projectId = row.dataset.id;
        if (projectId) {
            window.location.href = `/pages/projects/project-detail/${projectId}`;
        }
    })

    function renderDisplay(elementId, title, data, bgColor, icon){
        const div = document.getElementById(`${elementId}`)
        div.innerHTML = `
            <div class="card border-0 shadow-sm rounded-3 h-100">
                <div class="card-body p-4">
                    <div class="d-flex align-items-center justify-content-between">
                        <div>
                            <p class="text-muted small mb-2">${title} Projects</p>
                            <h4 class="fw-bold mb-0">${data}</h4>
                        </div>
                        <div class="${bgColor} m-1 bg-opacity-10 text-secondary rounded-3 p-3">
                            <i class="bi bi-${icon} fs-4"></i>
                        </div>
                    </div>
                </div>
            </div>
        `

        return div;
    }

    async function renderProjectTotal(){
        const data = await fetchReviewData();
        const projects = data.projects;
        console.log(projects)

        renderDisplay('total-display', 'TOTAL', projects.project_total, 'bg-primary', 'folder2-open');
        renderDisplay('draft-display', 'DRAFT', projects.project_draft, 'bg-secondary', 'file-earmark-text');
        renderDisplay('on-run-display', 'ON-RUN', projects.project_running, 'bg-warning', 'arrow-repeat');
        renderDisplay('completed-display', 'COMPLETED', projects.project_completed, 'bg-success', 'check-circle');
        renderDisplay('cancelled-display', 'CANCELLED', projects.project_cancelled, 'bg-danger', 'x-circle');
    }

    initialRender();
})