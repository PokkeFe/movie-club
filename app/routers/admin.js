/* -------------------------------------------------------------------------- */
/*                                Admin Router                                */
/* -------------------------------------------------------------------------- */

const express = require('express');
const router = express.Router();
const { dbp_movies } = require('../db/dbhandler');
const { getUserID, getUser, authMiddleware, adminAuthMiddleware } = require('../js/auth_methods');

/* --------------------------------- Routers -------------------------------- */

router.get('/', authMiddleware, adminAuthMiddleware, (req, res) => {
    res.render('admin/admin-hub', {user: req.user});
})

router.get('/addmovie', authMiddleware, adminAuthMiddleware, (req, res) => {
    res.render('admin/add-movie', {user: req.user});
})


/* --------------------------------- Export --------------------------------- */

module.exports = router;