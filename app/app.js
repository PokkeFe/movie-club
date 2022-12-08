const express = require("express");
const app = express();
const { dbp_users } = require('./db/dbhandler');
const { getUserID, getUser, authMiddleware, adminAuthMiddleware } = require('./js/auth_methods');
const cors = require('cors');
const cookieParser = require('cookie-parser')
const rateLimit = require("express-rate-limit");
const fetch = require('node-fetch');

// Setup Rate Limiting
const limiter = rateLimit({
    windowMs: 10 * 500,
    max: 1000
}); // 500 requests per 10 seconds
app.use(limiter);

// Setup middleware
app.use(express.static("public"));
app.use(express.json({ limit: "1mb" }));
app.use(cors({
    origin: '*',
    credentials: true
}));
app.use(cookieParser(process.env.cookieSecret));


/* --------------------------------- Routers -------------------------------- */

const api_router = require('./routers/api');
const admin_router = require('./routers/admin');

app.use('/api', api_router);
app.use('/admin', admin_router);


/* ---------------------------------- Views --------------------------------- */

app.set('view engine', 'pug');

app.get('/', authMiddleware, (req, res) => {
    res.render('home', {user: req.user});
})

app.get('/login', (req, res) => {
    // if logged in, redirect to main menu
    getUserID(req)
        .then(id => {
            if(!id) {
                res.render('auth/login.pug');
            } else {
                res.redirect('/');
            }
        })
        .catch(err => {
            console.log('Login Error: ', err.message);
            res.render('error', {header: 'Error!', message: 'Unknown error occurred.'});
        })
})

// Ranks --

app.get('/ranks', authMiddleware, (req, res) => {
    res.render('rank/rank_page', {user: req.user});
})

app.get('/compare', authMiddleware, (req, res) => {
    res.render('rank/compare', {user: req.user});
});

app.get('/users', authMiddleware, (req, res) => {
    res.render('users/user-list', {user: req.user});
})

app.get('/user', authMiddleware, (req, res) => {
    if(req.query.id) {
        console.log("Getting other user's page")
        dbp_users
            .then(udb => {
                return udb.findOne({_id: req.query.id});
            })
            .then(doc => {
                if(!doc) throw new Error("Couldn't find that user");
                res.render('users/user', {user: req.user, target_user: doc});
            })
            .catch(err => {
                console.log('Error: ', err.message);
                res.render('error', {header: 'Error!', message: err.message});
            })
    } else {
        res.render('users/user', {user: req.user, target_user: req.user});
    }
})

app.get('/settings', authMiddleware, (req, res) => {
    res.render('users/settings', {user: req.user});
})

/* -------------------------------------------------------------------------- */


/* --------------------------------- Export --------------------------------- */

module.exports = app;