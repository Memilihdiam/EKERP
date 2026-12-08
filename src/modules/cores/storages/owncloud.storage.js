const axios = require("axios");
const path = require("path");
const crypto = require("crypto");

const STORAGE_CONFIG = require("../../../config/storage.config");

class OwnCloudStorage {
    constructor() {
        this.config = STORAGE_CONFIG.owncloud;

        this.client = axios.create({
            baseURL: this.config.baseUrl,

            auth: {
                username: this.config.username,
                password: this.config.password,
            },

            timeout: 30_000,
        });
    }

    /**
     * Upload file ke OwnCloud
     *
     * @param {Object} file
     * @param {string} directory
     * @returns {Promise<Object>}
     */
    async upload(file, directory = "image") {
        if (!file || !file.buffer) {
            throw new Error("File is required");
        }

        const extension = path
            .extname(file.originalname)
            .toLowerCase();

        const fileName = this.generateFileName(extension);

        const relativePath = path
            .posix
            .join(
                this.config.rootPath,
                directory,
                fileName
            );

        await this.ensureDirectory(directory);

        await this.client.put(
            `/remote.php/dav/files/${this.config.username}/${relativePath}`,
            file.buffer,
            {
                headers: {
                    "Content-Type": file.mimetype,
                },
            }
        );

        return {
            fileName,
            path: `/${directory}/${fileName}`,
            url: `${this.config.publicUrl}/${directory}/${fileName}`,
            mimeType: file.mimetype,
            size: file.size,
        };
    }

    /**
     * Generate unique filename
     */
    generateFileName(extension) {
        const id = crypto.randomUUID();

        return `${id}${extension}`;
    }

    /**
     * Membuat directory jika belum ada
     */
    async ensureDirectory(directory) {
        const fullPath = path.posix.join(this.config.rootPath, directory);

        try {
            await this.client.request({
                method: "MKCOL",
                url: `/remote.php/dav/files/${this.config.username}/${fullPath}`,
            });
        } catch (error) {
            /**
             * 405 / 409 bisa terjadi ketika directory
             * sudah ada atau parent directory sudah tersedia
             */
            const status = error.response?.status;

            if (![405, 409].includes(status)) {
                throw error;
            }
        }
    }

    /**
     * Delete file
     */
    async delete(filePath) {
        if (!filePath) {
            return;
        }

        const relativePath = path.posix.join(this.config.rootPath, filePath.replace(/^\/+/, ""));

        await this.client.delete(`/remote.php/dav/files/${this.config.username}/${relativePath}`);
    }

    /**
     * Get file stream from OwnCloud for server proxy streaming
     * @param {string} filePath Relative path (e.g. /image/filename.jpg)
     * @returns {Promise<import('axios').AxiosResponse>}
     */
    async getFileStream(filePath) {
        if (!filePath) {
            throw new Error("File path is required");
        }

        const relativePath = path.posix.join(this.config.rootPath, filePath.replace(/^\/+/, ""));

        const response = await this.client.get(`/remote.php/dav/files/${this.config.username}/${relativePath}`,
            {
                responseType: "stream",
            }
        );

        return response;
    }
}

module.exports = new OwnCloudStorage();