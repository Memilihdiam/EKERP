const ownCloudStorage = require("./owncloud.storage");
const fileRepository = require("./file.repository");
const { httpStatus } = require("../../../utils/util");
const pool = require("../../../config/db");
const redisClient = require("../../../config/redis");

class FileService {

    /**
     * Upload image general
     */
    async uploadImage(file) {
        if (!file) {
            throw new Error("Image is required");
        }

        return await ownCloudStorage.upload(file, "image");
    }

    /**
     * Upload and update employee profile picture
     */
    async uploadEmployeeProfilePicture(employeeId, file) {
        if (!employeeId) {
            const error = new Error("Employee ID is required");
            error.statusCode = httpStatus.badRequest;
            throw error;
        }

        if (!file) {
            const error = new Error("Image file is required");
            error.statusCode = httpStatus.badRequest;
            throw error;
        }

        const employee = await fileRepository.findEmployeeById(employeeId);
        if (!employee) {
            const error = new Error("Employee not found");
            error.statusCode = httpStatus.notFound;
            throw error;
        }

        let connection;
        let uploadResult;
        try {
            connection = await pool.getConnection();
            await connection.beginTransaction();

            // Upload new image to OwnCloud under 'employees/profiles' directory
            uploadResult = await ownCloudStorage.upload(file, "employees/profiles");

            // Update database with new path
            await fileRepository.updateEmployeeProfilePicture(employeeId, uploadResult.path, connection);

            await connection.commit();

        } catch (err) {
            if (connection) await connection.rollback();

            if(uploadResult?.path){
                try{
                    await ownCloudStorage.delete(uploadResult.path);
                }catch(cleanErr){
                    console.error('Failed to clean up image, ', cleanErr);
                }
            }
            throw err;
        } finally {
            if (connection) connection.release();
        }
        
        // Delete old profile picture if exists
        if (employee.image_path) {
            try {
                await ownCloudStorage.delete(employee.image_path);
            } catch (delErr) {
                console.log("Warning: Failed to delete old profile picture from OwnCloud:", delErr.message);
            }
        }

        // Clear cache if any
        await redisClient.del(`employee-detail:${employeeId}`);
        await redisClient.del('all-employees');

        return {
            message: "Profile picture uploaded successfully",
            path: uploadResult.path,
            url: uploadResult.url
        };
    }

    /**
     * Proxy employee profile picture stream from OwnCloud
     */
    async getEmployeeProfilePictureStream(employeeId) {
        if (!employeeId) {
            const error = new Error("Employee ID is required");
            error.statusCode = httpStatus.badRequest;
            throw error;
        }

        const employee = await fileRepository.findEmployeeById(employeeId);
        if (!employee || !employee.image_path) {
            const error = new Error("Profile picture not found");
            error.statusCode = httpStatus.notFound;
            throw error;
        }

        // Stream file from OwnCloud via proxy
        const response = await ownCloudStorage.getFileStream(employee.image_path);
        return {
            stream: response.data,
            contentType: response.headers['content-type'] || 'image/jpeg'
        };
    }

    /**
     * Delete file
     */
    async deleteFile(filePath) {
        return await ownCloudStorage.delete(
            filePath
        );
    }
}

module.exports = new FileService();