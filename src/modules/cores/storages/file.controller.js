const { httpStatus } = require("../../../utils/util");
const fileService = require("./file.service");

exports.uploadEmployeeProfilePicture = async (req, res) => {
    const { employeeId } = req.params;
    const file = req.file;
    console.log(file);

    try {
        const result = await fileService.uploadEmployeeProfilePicture(employeeId, file);

        return res.status(httpStatus.ok).json({
            success: true,
            message: result.message,
            path: result.path,
            url: result.url
        });
    } catch (err) {
        console.log("Error while uploading employee profile picture: ", err);
        return res.status(err.statusCode || httpStatus.internalServerError).json({
            success: false,
            message: err.message || "Internal Server Error"
        });
    }
};

exports.getEmployeeProfilePicture = async (req, res) => {
    const { id } = req.user;

    try {
        const { stream, contentType } = await fileService.getEmployeeProfilePictureStream(id);

        res.setHeader("Content-Type", contentType);
        res.setHeader("Cache-Control", "public, max-age=86400"); // Cache for 1 day

        stream.pipe(res);
    } catch (err) {
        console.log("Error while streaming employee profile picture: ", err);
        if (!res.headersSent) {
            return res.status(err.statusCode || httpStatus.internalServerError).json({
                success: false,
                message: err.message || "Internal Server Error"
            });
        }
    }
};