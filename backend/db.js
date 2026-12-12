
const mysql = require('mysql2')
require('dotenv').config()

const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'findit_user',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'findit_db',
    port: process.env.DB_PORT || 3306,
    ssl: process.env.DB_SSL === 'true'
        ? { rejectUnauthorized: true }
        : undefined,
    allowPublicKeyRetrieval: true
})

db.connect((err) => {
    if (err) {
        console.log('Database connection failed:', err.message)
        return
    }

    console.log('MySQL Database Connected Successfully!')
})

module.exports = db
