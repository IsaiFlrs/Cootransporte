const oracledb = require('oracledb');

const dbConfig = {
    user: "cooTransporte",
    password: "isai1236",
    connectString: "localhost:1521/xe"
};

async function getConnection() {
    return await oracledb.getConnection(dbConfig);
}

module.exports = { oracledb, dbConfig, getConnection };
