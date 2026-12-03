const pool = require('../config/db');

async function withTransaction(work, externalConnection = null){
    if(externalConnection){
        return await work(externalConnection);
    }

    const connection = await pool.getConnection();;
    try{
        await connection.beginTransaction();
        const result = await work(connection);
        await connection.commit();
        return result;
    }catch(err){
        if(connection) await connection.rollback();
        throw err;
    }finally{
        if(connection) connection.release();
    }
}

module.exports = { withTransaction };