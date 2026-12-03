import { initRowClickNavigation } from "../../../shared/handleRoute.js";
import { fetchAllTeams } from "./team.data.js";

document.addEventListener('DOMContentLoaded', () => {
    const tableBody = document.getElementById('table-body');

    async function renderListTable(){
        const data = await fetchAllTeams();

        let teamRow = '';
        data.forEach(team => {
            const badge = team.team_status === 'ON DUTY' ? `badge rounded-pill text-bg-success` : `badge rounded-pill text-bg-secondary`;
            teamRow += `
                <tr data-id="${team.id}" class="team-row">
                    <td>${team.team_code}</td>
                    <td>${team.team_name}</td>
                    <td>${team.team_leader}</td>
                    <td class="${badge}">${team.team_status}</td>
                </tr>
            `;
        })

        tableBody.innerHTML = teamRow;
    }

    renderListTable();

    initRowClickNavigation({container: '#team-list', rowSelector: 'tr.team-row', getUrl: (teamId) => `/pages/projects/teams/team-detail/${teamId}`});
})