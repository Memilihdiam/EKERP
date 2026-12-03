import { post, apiEndpoints } from "../../../shared/api.js";
import { fetchEmployeeList } from "../../hris/employees/employee.data.js";


document.addEventListener('DOMContentLoaded', async () => {
    const addTeamForm = document.getElementById('add-team');
    const addMemberBtn = document.getElementById('add-btn');
    const formMember = document.getElementById('form-member-display');

    async function getEmployeeData(){
        const data = await fetchEmployeeList();
        return data
    }

    function updateLeaderOption() {
        const memberRows = document.querySelectorAll('.member-row');

        const leaderExists = [...memberRows].some(row => {
            return row.querySelector('.role').value === 'LEADER';
        });

        memberRows.forEach(row => {
            const roleSelect = row.querySelector('.role');
            const leaderOption = roleSelect.querySelector('option[value="LEADER"]');

            leaderOption.disabled = leaderExists && roleSelect.value !== 'LEADER';
        });
    }

    function renderAddMember(data, isDefault = false){
        const div = document.createElement('div');
        div.classList.add('member-row');
        div.innerHTML = `
            ${isDefault ? "" : `<button type="button" class="btn btn-sm btn-danger remove-member-form m-3">-</button>`}

            <div class="row g-3">
                <div class="col-6">
                    <label>Member Name</label>
                    <select class="member-id form-control" id="id-member"></select>
                </div>
                <div class="col-6">
                    <label>Role</label>
                    <select class="role form-control">
                        <option value="">SELECT MEMBER ROLE</option>
                        <option value="LEADER">Leader</option>
                        <option value="MEMBER">Member</option>
                    </select>
                </div>
            </div>

            <div class="row g-3">
                <div class="col-12">
                    <label>Join Date</label>
                    <input type="date" class="join-date form-control" required>
                </div>
            </div>
        `

        const memberId = div.querySelector('.member-id');
        let employeeOption = '';
        data.forEach(employee => {
            employeeOption += `
                <option value="${employee.id}">${employee.name}</option>
            `
        })

        memberId.innerHTML = `
            <option value="">SELECT MEMBER</option>
            ${employeeOption}
        `

        div.querySelector('.role').addEventListener('change', () => {
            updateLeaderOption();
        });

        const removeBtn = div.querySelector('.remove-member-form');

        if (removeBtn) {
            removeBtn.addEventListener('click', () => {
                const list = div.parentElement;

                if (list.querySelectorAll(':scope > .member-row').length > 1) {
                    div.remove();

                    updateLeaderOption();
                }
            });
        }

        return div;
    }

    const employeeData = await getEmployeeData();
    const memberDisplay = renderAddMember(employeeData, true);
    formMember.appendChild(memberDisplay);
    
    addMemberBtn.addEventListener('click', () => {
        const newMember = renderAddMember(employeeData, false);
        formMember.appendChild(newMember);
        updateLeaderOption();
    })

    addTeamForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const teamName = document.getElementById('team-name');
        const description = document.getElementById('description');
        const member = document.querySelectorAll('.member-row');

        let member_data = []
        let leaderId = null;
        member.forEach(row => {
            const employeeId = row.querySelector('.member-id').value;
            const role = row.querySelector('.role').value;

            const member = {
                employee_id: employeeId,
                role_in_team: role,
                join_date: row.querySelector('.join-date').value
            }

            member_data.push(member);

            if (role === 'LEADER') {
                leaderId = employeeId;
            }
        })

        if(!leaderId){
            alert('Please Select a Team Leader!');
            return;
        }

        const employeeIds = member_data.map(member => member.employee_id);
        if (new Set(employeeIds).size !== employeeIds.length) {
            alert('An employee cannot be added more than once!');
            return;
        }

        const team_data = {
            team_name: teamName.value,
            description: description.value,
            team_leader_id: leaderId
        }

        const payload = {
            team_data,
            member_data
        }

        try{
            const response = await post(apiEndpoints.addTeam, payload);
            if(response.success === true){
                alert(response.message);
                window.location.href = '/pages/projects/teams/team-list.html';
            }
        }catch(err){
            alert(err);
            console.log(err);
        }
    })

})