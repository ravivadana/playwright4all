const sql = require('mssql');
const sqlConfig= {
    user: process.env.DB_USER,
    password: process.env.DB_PWD,
    server: process.env.DB_HOST,
    database: process.env.DB_NAME,
    options: {
        encrypt: true,
        trustServerCertificate: true,
    },
};
const getQuery = async function (sourceTable, selectColumn, whereCondition, orderBy) {
    let query = "";
    query = `select ${selectColumn} from ${sourceTable} where ${whereCondition}`;
    if (orderBy !== undefined && orderBy !== null) {
        query = `${query} ${orderBy}`
    }
    return query;
}
export default async function getDBData(tbl,selcolumn,whereCond,orderBy){
    try {
        await sql.connect(sqlConfig);
        const querySql = await getQuery(tbl, selcolumn, whereCond, orderBy)
        const result = await sql.query(querySql);
        return result.recordset;
    } catch (err) {
        console.log(err);
        return err;
    }
}