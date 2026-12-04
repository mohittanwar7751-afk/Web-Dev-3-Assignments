
const { getDB } = require("../config/db");

function getNoteCollection() {
    return getDB().collection("notes");
}

module.exports = { getNoteCollection };
