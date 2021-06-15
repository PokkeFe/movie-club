const express = require("express");
const app = express();
const { dbp_movies } = require('./db/dbhandler');
const { getUserID, getUser, authMiddleware, adminAuthMiddleware } = require('./js/auth_methods');
const cors = require('cors');
const cookieParser = require('cookie-parser')
const rateLimit = require("express-rate-limit");

// Setup Rate Limiting
const limiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 150
}); // 150 requests per 10 minutes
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
    res.render('construction', {user: req.user});
})

app.get('/user/me', authMiddleware, (req, res) => {
    res.render('construction', {user: req.user});
})

/* -------------------------------------------------------------------------- */


/* --------------------------------- Export --------------------------------- */

module.exports = app;