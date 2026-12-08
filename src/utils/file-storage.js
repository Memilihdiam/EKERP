const path = require("path");

function getPublicFilePath(type, filename) {
    return `/assets/${type}/${filename}`;
}

module.exports = {getPublicFilePath};