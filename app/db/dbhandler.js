const Datastore = require('nedb-promises');
const fs = require('fs');
const AWS = require('aws-sdk');
const path = require('path');

const DATABASE_BUCKET = "movieclub-databases";
const DEPLOY_ENV = process.env.deployEnvironment
const DISABLE_S3_SAVE = process.env.DISABLE_S3_SAVE || false;
const DISABLE_S3_LOAD = process.env.DISABLE_S3_LOAD || false;

const LOCAL_DB_PATH = path.normalize(process.env.localDBPath || __dirname + '/local/');

/* -------------------------------------------------------------------------- */
/*                               Load DB From S3                              */
/* -------------------------------------------------------------------------- */

console.log("Loading data from S3...");
const s3 = new AWS.S3();

/* --------------------------------- Methods -------------------------------- */

function getDatabasePromise(dbName) {
    return new Promise((resolve, reject) => {
        let fulldbName = DEPLOY_ENV + '_' + dbName;
        if(DISABLE_S3_LOAD) {
            resolve(generateLocalDatabase(dbName, undefined));
            return;
        }
        getDatabaseFromBucket(fulldbName).then(
            (value) => {
                resolve(generateLocalDatabase(dbName, value.Body));
            },
            (err) => {
                resolve(generateLocalDatabase(dbName, undefined));
            }
        )
    })
}

function getDatabaseFromBucket(dbKey) {
    let params = {
        Bucket: DATABASE_BUCKET,
        Key: dbKey
    }
    return s3.getObject(params).promise();
}

function generateLocalDatabase(filename, buffer) {
    let path = LOCAL_DB_PATH + filename;
    if(!fs.existsSync(path)){
        fs.writeFileSync(path, (buffer) ? buffer : Buffer.from(''));
    } else {
        if(!buffer){
            console.log(`Loading ${filename} from disk.`);
        } else {
            // Buffer exists, delete existing file and write new
            console.log(`Writing ${filename} with buffer.`);
            fs.rmSync(path);
            fs.writeFileSync(path, buffer);
        }
    }

    return new Datastore({filename: path, autoload: true});
}

/* ---------------------------------- Loads --------------------------------- */

let moviesdb = getDatabasePromise('movies.db');
let usersdb = getDatabasePromise('users.db');
let rankingsdb = getDatabasePromise('rankings.db');
let authTokensdb = getDatabasePromise('authtokens.db');

/* -------------------------------------------------------------------------- */


/* -------------------------------------------------------------------------- */
/*                                Save DB To S3                               */
/* -------------------------------------------------------------------------- */

async function saveDBToS3(filename) {
    // quit if saving disabled
    if(DISABLE_S3_SAVE) return;

    console.log(`Saving ${filename} to S3`);
    let path = LOCAL_DB_PATH + filename;
    if(fs.existsSync(path)){
        let buffer = fs.readFileSync(path);
        let keyName = DEPLOY_ENV + '_' + filename;
        let params = {
            Body: buffer,
            Bucket: DATABASE_BUCKET,
            Key: keyName
        }
        return s3.putObject(params).promise();
    } else {
        console.log(`ERROR: Database ${filename} does not exist.`);
    }
}

/* -------------------------------------------------------------------------- */


/* -------------------------------------------------------------------------- */
/*                               Helper Methods                               */
/* -------------------------------------------------------------------------- */

function cleanAuthDB() {
    return new Promise((resolve, reject) => {
        authTokensdb
            .then(db => {
                return db.remove({'expire': {$lt: Date.now()}})
            })
            .then(num_affected => {
                console.log(num_affected + " tokens removed.");
            })
            .catch(err => {
                console.log(err.message);
            })
    })
}

cleanAuthDB();

/* --------------------------------- Exports -------------------------------- */

module.exports = {
    dbp_users: usersdb,
    dbp_movies: moviesdb,
    dbp_rankings: rankingsdb,
    dbp_authtokens: authTokensdb,
    saveDBToS3: saveDBToS3
}
