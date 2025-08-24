const { ObjectId } = require('mongodb');
const moment = require('moment');
const { createCollectionInstance } = require('../../config/index');
const _ = require('lodash');
class Db {
    constructor(collection, reqUser = null) {
        this.collection = collection;
        this.reqUser = reqUser;
        this.collectionInstance = null;
    }

    async attachCollectionInstance() {
        if (this.collectionInstance === null) {
            this.collectionInstance = await createCollectionInstance(this.collection);
        }
        // if (!this.dbInstance) {
        //     this.dbInstance = await createDbInstance();
        // }
        // this.collectionInstance = this.dbInstance.collection(collectionName);
        // return this.collectionInstance;
    }

    getTimestamp() {
        return moment().format('DD.MM.YYYY HH:mm');
    }

    async insertOne(data) {
        await this.attachCollectionInstance();
        const insertData = {
            ...data,
            createdAt: this.getTimestamp()
        };

        if (this.reqUser !== null) {
            _.assign(insertData, {
                createdBy: {
                    _id: new ObjectId(this.reqUser.userId),
                    name: this.reqUser.userName
                }
            });
        }

        return await this.collectionInstance.insertOne(insertData);
    }

    async insertMany(dataArray) {
        await this.attachCollectionInstance();
        const insertDataArray = dataArray.map(data => ({
            ...data,
            createdAt: this.getTimestamp(),
            ...(this.reqUser && {
                createdBy: {
                    _id: new ObjectId(this.reqUser.userId),
                    name: this.reqUser.userName
                }
            })
        }));

        return await this.collectionInstance.insertMany(insertDataArray);
    }

    async findOne(filter) {
        await this.attachCollectionInstance();
        return await this.collectionInstance.findOne(filter);
    }

    async find(filter = {}, options = {}) {
        await this.attachCollectionInstance();
        const { page = 1, limit = 10, sort = {}, ...otherOptions } = options;

        if (page && limit) {
            const skip = (page - 1) * limit;
            return await this.collectionInstance
                .find(filter, otherOptions)
                .sort(sort)
                .skip(skip)
                .limit(limit)
                .toArray();
        }

        return await this.collectionInstance
            .find(filter, otherOptions)
            .sort(sort)
            .toArray();
    }

    async updateOne(filter, updateData) {
        await this.attachCollectionInstance();

        updateData.$set = updateData.$set || { updatedAt: this.getTimestamp() }
        updateData.$set.updatedAt = updateData.$set.updatedAt || this.getTimestamp();
        const updateObj = {
            ...updateData,
        };

        if (this.reqUser) {
            _.assign(updateObj.$set, {
                updatedBy: {
                    _id: new ObjectId(this.reqUser.userId),
                    name: this.reqUser.userName
                }
            })
        }
        console.log('till here', this.reqUser);
        return await this.collectionInstance.findOneAndUpdate(
            filter,
            updateObj,
            {
                upsert: false,
                returnDocument: 'after',
            });

    }

    async updateMany(filter, updateData) {
        await this.attachCollectionInstance();

        updateData.$set = updateData.$set || { updatedAt: this.getTimestamp() }
        updateData.$set.updatedAt = updateData.$set.updatedAt || this.getTimestamp();
        const updateObj = {
            ...updateData,
        };

        if (this.reqUser) {
            _.assign(updateData.$set, {
                updatedBy: {
                    _id: new ObjectId(this.reqUser.userId),
                    name: this.reqUser.userName
                }
            })
        }

        return await this.collectionInstance.updateMany(
            filter,
            updateObj,
            {
                upsert: false,
                returnDocument: 'after',
            }
        );
    }


    async aggregate(pipeline) {
        await this.attachCollectionInstance();

        return await this.collectionInstance.aggregate(pipeline).toArray();
    }

    async deleteOne(filter) {
        await this.attachCollectionInstance();

        return await this.collectionInstance.deleteOne(filter);
    }

    async deleteMany(filter) {
        await this.attachCollectionInstance();

        return await this.collectionInstance.deleteMany(filter);
    }
}

module.exports = Db;
