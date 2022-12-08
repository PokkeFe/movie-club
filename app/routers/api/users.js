/* -------------------------------------------------------------------------- */
/*                                  Users API                                 */
/* -------------------------------------------------------------------------- */

const express = require('express');
const router = express.Router();
const { dbp_rankings, dbp_users } = require('../../db/dbhandler');
const { getUserID } = require('../../js/auth_methods');


/* ----------------------------- List all users ----------------------------- */

router.get('/list', (req, res) => {
    console.log("request make to list users")
    // return a json list of all user names and ids
    dbp_users.then(udb => {
        return udb.find({});
    })
    .then(doc => {
        if(!doc) throw new Error("Couldn't get users.")
        let users = doc.map((val) => {
            return {
                username: val.username,
                id: val._id,
                img: val.img
            }
        })
        res.json({ success: true, data: users });
    })
    .catch(err => {
        console.log("ERROR", err);
        res.json({ success: false, error: err.message});
    });
});


/* ------------------------------ Export Router ----------------------------- */

module.exports = router;