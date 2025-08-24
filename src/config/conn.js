const url = "mongodb://localhost:27017/?readPreference=primary&appname=MongoDB%20Compass&directConnection=true&ssl=false";

const { MongoClient } = require('mongodb');

let dbInstance = null;

async function createDbInstance() {
    if (dbInstance !== null) {
        return dbInstance;
    }
    console.log("Connecting to db....")
    const db = await MongoClient.connect(url);
    console.log("Connected to db Successfully!!")

    dbInstance = db.db("dtest");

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
