//import mysql2 package
const mysql = require("mysql2");

//load .env variables
require("dotenv").config();

//Create MySQL connection pool
//pool allows multiple database requests efficiently

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

//Convert pool to promise version so we can use async/await

const promiseDb = db.promise();
module.exports = promiseDb;