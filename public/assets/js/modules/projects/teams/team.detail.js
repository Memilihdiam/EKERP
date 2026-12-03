import { fetchTeamDetail } from "./team.data.js";

document.addEventListener('DOMContentLoaded', () => {
    const memberActive = document.getElementById('member-active');
    
    const getTeamIdFromUrl = () => {
        const path = window.location.pathname;
        const parts = path.split('/');
        return parts[parts.length - 1];
    };

    async function renderDetail(){
        const team_id = getTeamIdFromUrl();
        const data = await fetchTeamDetail(team_id);
        const team = data.team;
        const member = data.member;

        document.getElementById('team-name').innerHTML = team.team_name;
        document.getElementById('team-code').innerHTML = team.team_code;
        document.getElementById('team-leader').innerHTML = team.team_leader;
        document.getElementById('team-description').innerHTML = team.description;
        console.log(data);

        let memberRowHTML = '';
        member.forEach(item => {
            memberRowHTML += `
                <tr>
                    <td>${item.name}</td>
                    <td>${item.role_in_team}</td>
                    <td>${new Date(item.join_date).toLocaleDateString('id-ID')}</td>
                </tr>
            `
        })

        memberActive.innerHTML = memberRowHTML;
    }

    renderDetail();
})
