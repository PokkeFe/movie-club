/* -------------------------------------------------------------------------- */
/*                                 API Router                                 */
/* -------------------------------------------------------------------------- */

const express = require('express');
const router = express.Router();
const { dbp_movies } = require('../db/dbhandler');

/* --------------------------------- Routers -------------------------------- */

const user_api = require('./api/user')
const users_api = require('./api/users')
const admin_api = require('./api/admin')
const auth_api = require('./api/auth')

router.use('/user', user_api);
router.use('/users', users_api);
router.use('/admin', admin_api);
router.use('/auth', auth_api);

/* ----------------------------------- API ---------------------------------- */

router.get("/movies", (request, response) => {
    dbp_movies
        .then((mdb) => {
            return mdb.find({});
        })
        .then(data => {
            response.json({ success: true, data: data });
        })
        .catch(err => {
            response.json({ success: false, error: err.message});
        })
});

router.get("/ping", (req, res) => {
    res.json({success: true, data:"pong"});
})


/* --------------------------------- Export --------------------------------- */

module.exports = router;