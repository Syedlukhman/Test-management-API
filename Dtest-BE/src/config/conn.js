// Support both local development and containerized environments
// Prioritize MONGODB_URI for Docker environments, fallback to individual variables
let url = process.env.MONGODB_URI
// if (process.env.MONGODB_URI) {
//     url = process.env.MONGODB_URI;
// } else {
//     const MONGO_HOST = process.env.MONGO_HOST || 'localhost';
//     const MONGO_PORT = process.env.MONGO_PORT || '27017';
//     const MONGO_DB = process.env.MONGO_DB || 'dtest';
//     const MONGO_USERNAME = process.env.MONGO_USERNAME;
//     const MONGO_PASSWORD = process.env.MONGO_PASSWORD;

//     if (MONGO_USERNAME && MONGO_PASSWORD) {
//         url = `mongodb://${MONGO_USERNAME}:${MONGO_PASSWORD}@${MONGO_HOST}:${MONGO_PORT}/${MONGO_DB}?authSource=admin&readPreference=primary&appname=MongoDB%20Compass&directConnection=true&ssl=false`;
//     } else {
//         url = `mongodb://${MONGO_HOST}:${MONGO_PORT}/?readPreference=primary&appname=MongoDB%20Compass&directConnection=true&ssl=false`;
//     }
// }
console.log('MongoDB URL:', url.replace(/:([^:@]+)@/, ':***@')); // Hide password in logs

const { MongoClient, ServerApiVersion } = require('mongodb');

let dbInstance = null;

async function createDbInstance() {
    if (dbInstance !== null) {
        return dbInstance;
    }
    console.log("Connecting to db....")
    const db = await MongoClient.connect(url, {
        serverApi: {
            version: ServerApiVersion.v1,
            strict: true,
            deprecationErrors: true,
        }
    });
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