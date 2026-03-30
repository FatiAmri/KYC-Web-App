require('dotenv').config(); //to bring in all of our environment variables from .env file

const { Pool } = require("pg"); //to require the pg module installed

const isProduction = process.env.NODE_ENV === 'production'; // to see if our apps hosted in production or developmnent

const connectionString  = `postgresql://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_DATABASE}`//we're going to use our environment variables here

const pool = new Pool({ // initialize a new pool variable that's gonna be an object
    connectionString: isProduction ? process.env.DATABASE_URL : connectionString // 1st variable in this object
});

module.exports = { pool };