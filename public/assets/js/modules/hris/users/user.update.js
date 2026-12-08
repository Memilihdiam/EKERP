import { apiEndpoints, postFile } from "../../../shared/api.js";
import { fetchUserData } from "./user.data.js";

document.addEventListener('DOMContentLoaded', () => {
    const photoProfile = document.getElementById('photo-profile-display');
    const tab = document.querySelector('.center-tab');
    const overlay = document.querySelector('.page-overlay');

    photoProfile.addEventListener('click', () => {
        tab.classList.add('show');
        overlay.classList.add('show');

        tab.innerHTML = `
            <div class="m-1 d-flex justify-content-between">
                <h3>Edit Profile</h3>
                <button type="button" id="close" class="btn btn-danger btn-lg"><i class="bi bi-x"></i></button>
            </div>
            <div class="m-1">
                <div class="d-flex justify-content-center" style="max-width:95%;max-height:240px;">
                    <img id="preview" width="300" height="200">
                </div>
                <form id="update-profile">
                    <div class="row g-1 m-2">
                        <div class="col-12">
                            <label>Image Profile <span class="text-danger">(Note: Less than 5 mb file)</span></label>
                            <input type="file" id="image-input" class="form-control" required>
                        </div>
                    </div>
                    <div class="row g-1 m-2">
                        <div class="col-12 d-flex justify-content-center">
                            <button type="submit" class="btn btn-primary">Save</button>
                        </div>
                    </div>
                </form>
            </div>
        `;

        const updateForm = document.getElementById('update-profile');
        const imageInput = document.getElementById('image-input');

        imageInput.addEventListener('change', function () {
            const file = this.files[0];

            if(file){
                const preview = document.getElementById('preview');
                preview.src = URL.createObjectURL(file);
                preview.style.display = "block";
            }
        })
        
        updateForm.addEventListener('submit', async (e) => {
            e.preventDefault()
            await   uploadImage();
        })

        document.getElementById('close').addEventListener('click', () => {
            tab.classList.remove('show');
            overlay.classList.remove('show');
        })
    })

    overlay.addEventListener('click', (e) => {
        tab.classList.remove('show');
        overlay.classList.remove('show');
    })

    async function uploadImage() {
        const data = await fetchUserData();

        const imageInput = document.getElementById('image-input');
        const file = imageInput.files[0];

        if (!file) {
            alert("Choose Image First!");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("File size must be less than 5 MB!");
            return;
        }

        const formData = new FormData();
        formData.append('image', file);

        console.log("File:", file);
        console.log("FormData:", [...formData.entries()]);

        try {
            const response = await postFile(apiEndpoints.updatePhotoProfile(data.id), formData);

            if (response.success === true) {
                alert(response.message);
            }

        } catch (err) {
            console.error(err);
            alert("Error uploading profile picture");
        }
    }

})