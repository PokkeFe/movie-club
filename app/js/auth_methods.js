/* -------------------------------------------------------------------------- */
/*                                Auth Methods                                */
/* -------------------------------------------------------------------------- */

const { dbp_authtokens, dbp_users } = require('../db/dbhandler');


/* ------------------------ Get User ID from Request ------------------------ */

async function getUserID(request) {
    let token = request.signedCookies.authToken;
    if(token == undefined) return Promise.resolve(null);
    let auth_db;
    return dbp_authtokens
        .then(db => {
            auth_db = db;
            return auth_db.findOne({ token: token });
        })
        .then(doc => {
            if(doc == undefined) throw new Error('Token not found in database.')
            const now = new Date();
            if(now.getTime() > doc.expire) {
                // expired
                auth_db.remove({ _id: doc._id });
                throw new Error("Token expired.");
            }
            return Promise.resolve(doc.user_id);
        })
        .catch(err => {
            console.log("getUserID Error: ", err);
            Promise.resolve(null);
        })
}


/* -------------------------- Get User from Request ------------------------- */

async function getUser(request) {
    let user_id;
    return getUserID(request)
        .then(id => {
            if(id == null) {
                console.log("ID is null");
                return null;
            } else {
                user_id = id.toString();
                return dbp_users
                    .then(db => {
                        return db.findOne({ _id:user_id });
                    })
                    .then(doc => {
                        if(doc == undefined) throw new Error("Unable to get user from ID.");
                        return Promise.resolve(doc);
                    })
            }
        })
        .catch(err => {
            console.log("GetUserName Error. ", err.message);
            throw err;
        })
}


/* ----------------------------- Auth Middleware ---------------------------- */

async function authMiddleware(req, res, next) {
    try {
        let user = await getUser(req);
        if(user) {
            req.user = user;
            return next();
        } else {
            res.redirect('/login');
        }
    } catch(err) {
        res.render('error', {
            header: 'Uh oh!',
            message: 'Failed to get user data'
        });
    }
}

async function adminAuthMiddleware(req, res, next) {
    let user = req.user;
    if(user) {
        if(user.rank != undefined && user.rank == 'admin') {
            return next();
        } else {
            res.render('error', { message: 'Permission denied.', header: '500' });
        }
    } else {
        res.redirect('/login');
    }
}

/* --------------------------------- Exports -------------------------------- */

module.exports = {
    getUserID: getUserID,
    getUser: getUser,
    authMiddleware: authMiddleware,
    adminAuthMiddleware: adminAuthMiddleware
}