// Support both local development and containerized environments
const MONGO_HOST = process.env.MONGO_HOST || 'localhost';
const MONGO_PORT = process.env.MONGO_PORT || '27017';
const MONGO_DB = process.env.MONGO_DB || 'dtest';

// For containerized environment, use 'mongo' as host (Docker service name)
// For local development, use 'localhost'
// const url = `mongodb://${MONGO_HOST}:${MONGO_PORT}/?readPreference=primary&appname=MongoDB%20Compass&directConnection=true&ssl=false`;
// const url = 'mongodb://localhost:27017/dtest'
const url = 'mongodb://localhost:27017/?readPreference=primary&appname=MongoDB%20Compass&directConnection=true&ssl=false'

const { MongoClient } = require('mongodb');

let dbInstance = null;

async function createDbInstance() {
    if (dbInstance !== null) {
        return dbInstance;
    }
    console.log("Connecting to db....")
    const db = await MongoClient.connect(url);
    console.log("Connected to db Successfully!!")

    dbInstance = db.db('dtest');

    return dbInstance;
}

async function createCollectionInstance(collection) {
    dbInstance = dbInstance || (await createDbInstance());

    return dbInstance.collection(collection);
}

module.exports = {
    createDbInstance,
    createCollectionInstance,
};