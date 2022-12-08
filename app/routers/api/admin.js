/* -------------------------------------------------------------------------- */
/*                                  Admin API                                 */
/* -------------------------------------------------------------------------- */

const express = require('express');
const router = express.Router();
const https = require('https');
const { dbp_movies, saveDBToS3, dbp_rankings } = require('../../db/dbhandler');
const fetch = require('node-fetch');
const { authMiddleware, adminAuthMiddleware } = require('../../js/auth_methods');

const ADMIN_CODE = process.env.ADMIN_CODE;
const TMDB_API_KEY = process.env.TMDB_API_KEY;

/* ---------------------------- Router Middleware --------------------------- */

router.use(authMiddleware);
router.use(adminAuthMiddleware);


/* ----------------------------- Add Movie By ID ---------------------------- */

router.post("/movie/add", (request, response) => {
    let id = request.body.id;

    // validate data
    if(id == undefined){
        response.json({ success: false, error: "Invalid movie ID" });
        return;
    }

    console.log(`ADMIN: Adding a movie to database. ID: ${id}`);

    // query tmdb for the ID
    let query = `https://api.themoviedb.org/3/movie/${id}?api_key=${TMDB_API_KEY}&language=en-US`;
  
    let movie_db;

    // first, query local moviedb for movie id
    dbp_movies
        .then(db => {
            movie_db = db;
            return movie_db.count({ _id: id });
        })
        .then(count => {
            if(count > 0) throw new Error("Movie already exists in DB.")
            // movie not in database, good to go
            return fetch(query)
        })
        .then(res => {
            if(res.status != 200) throw new Error("Couldn't get data from TMDB.");
            return res.json();
        })
        .then(json => {
            let movie_data = {
                title: json.title,
                date: json.release_date,
                rating: json.vote_average,
                overview: json.overview,
                poster_path: json.poster_path,
                _id: json.id
            }
            return movie_db.insert(movie_data);
        })
        .then(doc => {
            response.json({ success: true, data: id });
            saveDBToS3('movies.db');
        })
        .catch(err => {
            response.json({ success: false, error: err.message });
        })
})

/* ----------------------- Remove Movie from Database ----------------------- */

router.post("/movie/remove", (request, response) => {
    console.log("Remove movie request");
    let id = request.body.movie_id;

    if(id == undefined) {
        response.json({ success:false, error:"ID undefined." });
    }

    console.log(`ADMIN: Removing a movie from the database. ID:${id}`);
    dbp_movies
        .then((mdb) => {
            return mdb.remove({ _id: id });
        })
        .then(count => {
            if(count == 0) throw new Error("Couldn't remove movie.");
            response.json({ success:true, data: id });
            saveDBToS3("movies.db");
            dbp_rankings    
                .then(rdb => {
                    return rdb.update({ movie_ids: { $in: [id] } }, { $pull: { movie_ids: id } }, { multi: true });
                })
                .then(numAffected => {
                    saveDBToS3("rankings.db");
                    return;
                })
                .catch(err => {
                    console.log(err.message);
                });
        })
        .catch(err => {
            response.json({ success:false, error:err.message });
        })
});


/* ------------------------------ Search Movies ----------------------------- */

router.post("/tmdb/query", (request, response) => {
    let page = request.body.page || 1;
    let title = request.body.title;

    // validate request data
    if(!title || title.length < 1) {
        response.json({ success: false, error: "Title too short." });
        return;
    }

    // create query
    let query = "https://api.themoviedb.org/3/search/movie?" +
        `api_key=${TMDB_API_KEY}&` +
        `page=${page}&` +
        `query=${title}&` +
        "language=en-US";
    
    fetch(query)
        .then(res => {
            return res.json();
        })
        .then(res => {
            res.title = title;
            response.json({ success: true, data: JSON.stringify(res)});
        })
        .catch(err => {
            console.log("error", err);
            response.json({ success: false, error: err.message });
        })
    return;
})


/* ------------------------------ Export Router ----------------------------- */

module.exports = router;