/* -------------------------------------------------------------------------- */
/*                                  Auth API                                  */
/* -------------------------------------------------------------------------- */

const express = require('express');
const router = express.Router();
const { dbp_rankings, dbp_users, dbp_authtokens, saveDBToS3 } = require('../../db/dbhandler');
const crypto = require("crypto");


/* ---------------------------------- Login --------------------------------- */

router.post("/login", (request, response) => {
    // if user login details invalid, reject
    if(!isValidUserDetails(request.body.username, request.body.password)) {
        response.json({ success: false, error: "Invalid login details." });
        return;
    }
    let user_id;
    let user = {
        username: request.body.username,
        hash: crypto
            .createHash('sha256')
            .update(request.body.password)
            .digest('base64')
    }

    dbp_users
        .then((udb) => {
            return udb.findOne(user);
        })
        .then(doc => {
            // if no user found, reject
            if(doc == null) throw new Error("User not found.");
            user_id = doc._id;

            // write the auth token to the auth token database
            return dbp_authtokens;
        })
        .then(db => {
            // generate token
            let token = crypto.randomBytes(64).toString('base64');
            // remove = from token
            token = token.replace(/=/g, '');
            console.log("token: " + token);
            // generate an expiration
            let expireDate = Date.now()+(10*24*60*60*1000);
            let d = new Date(0);
            d.setUTCMilliseconds(expireDate);
            console.log('expiring ' + d.toDateString());
            
            let entry = {
                user_id: user_id,
                token: token,
                expire: expireDate
            }
            return db.insert(entry)
        })
        .then(doc => {
            if(!doc.token) throw new Error('Unable to save AuthToken to db.');
            response.cookie('authToken', doc.token, {
                expire: doc.expire,
                signed: true
            })
            response.json({ success: true, data: doc });
            saveDBToS3('authtokens.db');
        })
        .catch(err => {
            response.json({ success: false, error: err.toString() });
        })
});


/* --------------------------------- Logout --------------------------------- */

router.get('/logout', (req, res) => {
    // get the authtoken
    // set the authtoken expiration to now
    try{
        let token = req.signedCookies.authToken;
        if(token == undefined) throw new Error("No authToken found.");
        res.cookie('authToken', token, {
            maxAge: 0,
            signed: true
        })
        res.json({ success: true });
        dbp_rankings
            .then(rdb => {
                rdb.remove({'token': token})
            })
            .catch(err => {
                console.log("Failed to remove authToken. ", err.message);
            })
    } catch(err) {
        res.json({ success: false, error: err.message });
    }
});


/* ----------------------------- Create new user ---------------------------- */

router.post("/create", (request, response) => {
    // Validate the request
    if(!isValidUserDetails(request.body.username, request.body.password)) {
        response.json({ success: false, error: "Invalid inputs." });
        return;
    }

    let user_db;
    let user_id;

    dbp_users
        .then(db => {
            user_db = db;
            return user_db.count({ username: request.body.username });
        })
        .then(count => {
            // Check if the username is taken
            if(count > 0) throw new Error("User already exists with that username.")
            
            let pwd_hash = crypto
                .createHash("sha256")
                .update(request.body.password)
                .digest("base64")

            console.log(`Hashed Password: ${pwd_hash}`)
            let user = {
                username: request.body.username,
                hash: pwd_hash,
                img: "ghost.fff.000"
            }
            return user_db.insert(user);
        })
        .then(doc => {
            user_id = doc._id;
            saveDBToS3('users.db');
            response.json({ success:true, data: doc });
            // initialize user's ranking list
            dbp_rankings
                .then(rdb => {
                    return rdb.insert({
                        user_id: user_id,
                        movie_ids: []
                    });
                })
                .then(doc => {
                    saveDBToS3('rankings.db');
                })
        })
        .catch(err => {
            console.log("ERROR", err);
            response.json({ success:false, error:err });
        })
});

function isValidUserDetails(username, password) {
    const username_regex = /^[a-z0-9\s_-]*$/gi
    const password_regex = /^[a-z0-9\s!@#$%^&*]*$/gi

    console.log(username, password);

    // validate username
    if(!username) return false;
    if(username.length < 4) return false;
    if(username.length > 20) return false;
    username_regex.lastIndex = 0;
    if(!username_regex.test(username)) return false;

    // validate password
    if(!password) return false;
    if(password.length < 8) return false;
    if(password.length > 100) return false;
    username_regex.lastIndex = 0;
    if(!password_regex.test(password)) return false;

    return true;
}


/* --------------------------------- Exports -------------------------------- */

module.exports = router;