require('dotenv').config();
const sql = require('mssql');
const { getTrustServerCertificate } = require('./dbTlsConfig');

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    port:Number(process.env.DB_PORT),
    database: process.env.DB_DATABASE,
    options: {
        encrypt: true, // if you're on Azure
        trustServerCertificate: getTrustServerCertificate()
    }
};

async function testDBConnection() {
    try {
        const pool = await sql.connect(dbConfig);
        console.log('Connection Successful!');
        pool.close();
    } catch (err) {
        console.error('Connection Failed:', err.message);
    }
}

testDBConnection();
