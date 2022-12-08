/* -------------------------------------------------------------------------- */
/*                                  User API                                  */
/* -------------------------------------------------------------------------- */


const express = require('express');
const router = express.Router();
const { dbp_rankings, dbp_users, saveDBToS3 } = require('../../db/dbhandler');
const crypto = require("crypto");
const { getUserID } = require('../../js/auth_methods');


/* ---------------------------------- Ranks --------------------------------- */

router.post("/rank", (request, response) => {
    console.log("USER: adding a new movie to ranking");
    let pos = request.body.position;
    let new_movie = request.body.movie_id;

    console.log(pos, new_movie);

    if (!new_movie) {
        response.json({ success: false, error: 'Movie ID undefined' });
        return;
    }
    if (pos == undefined) {
        response.json({ success: false, error: 'Position undefined' });
        return;
    }

    new_movie = parseInt(new_movie);

    let user_id;
    let movie_id_list;
    let ranking_db;

    getUserID(request)
        .then(id => {
            if (id == undefined || id == null) throw new Error("User ID not found.");
            user_id = id;
            return dbp_rankings;
        })
        .then(rdb => {
            ranking_db = rdb;
            return ranking_db.findOne({ user_id: user_id })
        })
        .then(doc => {
            console.log(doc.user_id);
            if (doc == undefined) {
                // create a fresh ranking list
                movie_id_list = [];
                if (movie_id_list.length >= 0 && pos < (movie_id_list.length + 1) && pos >= 0) {
                    movie_id_list.splice(pos, 0, new_movie);
                    return ranking_db.insert(
                        { user_id: user_id, movie_ids: movie_id_list }
                    ).then(doc => {
                        if (doc == undefined) return Promise.resolve(0);
                        return Promise.resolve(1);
                    }).catch(err => {
                        return Promise.resolve(0);
                    });
                } else {
                    throw new Error("Invalid position supplied.");
                }
            } else {
                movie_id_list = doc.movie_ids || [];
                if (movie_id_list.length >= 0 && pos < (movie_id_list.length + 1) && pos >= 0) {
                    movie_id_list.splice(pos, 0, new_movie);
                    return ranking_db.update(
                        { user_id: user_id },
                        { $set: { movie_ids: movie_id_list } },
                        {}
                    );
                } else {
                    throw new Error("Invalid position supplied.");
                }
            }
        })
        .then(count => {
            if (count == 0) throw new Error("Failed to update movie ranking list.");
            response.json({ success: true, data: new_movie });
            try {
                saveDBToS3('rankings.db');
            } catch (e) {
                return;
            }
            return;
        })
        .catch(err => {
            console.log("USER: ERROR", err.message);
            response.json({ success: false, error: err.message });
            return;
        })
});

router.post("/unrank", (request, response) => {
    let movie_id = request.body.movie_id;

    if (movie_id == undefined) {
        response.json({ success: false, error: "Movie ID undefined." });
        return;
    }

    let user_id;
    let ranking_db;

    console.log("USER: removing a movie from user's ranking", `ID: ${movie_id}`);

    getUserID(request)
        .then(id => {
            if (id == undefined) throw new Error("Unable to get user ID.");
            user_id = id;
            return dbp_rankings;
        })
        .then(db => {
            ranking_db = db;
            return ranking_db.findOne({ user_id: user_id });
        })
        .then(doc => {
            if (doc == undefined) throw new Error("Unable to get user's rankings.");
            let index = doc.movie_ids.indexOf(movie_id);
            if (index == -1) throw new Error("Unable to find movie ID in rankings.");
            doc.movie_ids.splice(index, 1);
            return ranking_db.update({ user_id: user_id },
                { $set: { movie_ids: doc.movie_ids } },
                {}
            );
        })
        .then(count => {
            if (count < 1) {
                throw new Error("Unable to update rankings in database");
            }
            console.log("USER: Movie successfully removed.");
            response.json({ success: true, data: movie_id });
            saveDBToS3('rankings.db');
        })
        .catch(err => {
            console.log("USER: ERROR ", err.message);
            response.json({ success: false, error: err.message });
        })
});


/* ------------------------------- User Movies ------------------------------ */

router.get("/movies", (request, response) => {
    console.log("Requesting user's list of ranked movies");

    let user_id;

    // Check if the user hash matches a ranking database entry
    // if so, return the list of movie ids associated with that user
    getUserID(request)
        .then(id => {
            if (id == null) throw new Error("Cannot get UserID from AuthToken.");
            if (request.query.id != undefined) {
                user_id = request.query.id
            } else {
                user_id = id;
            }
            return dbp_rankings;
        })
        .then(rdb => {
            return rdb.findOne({ user_id: user_id });
        })
        .then(data => {
            if (data == null) throw new Error("Cannot find user.");
            response.json({ success: true, data: data.movie_ids });
        })
        .catch(err => {
            console.log("ERROR", err);
            response.json({ success: false, error: err.message });
        });

});


/* ------------------------------ Get User Info ----------------------------- */

router.get("/get", (request, response) => {
    console.log("Requesting user info")

    let user_id

    getUserID(request)
        .then(id => {
            if (id == null) throw new Error("Cannot get UserID from AuthToken.")
            if (request.query.id != undefined) {
                user_id = request.query.id
            } else {
                user_id = id
            }
            return dbp_users
        })
        .then(udb => {
            return udb.findOne({_id: user_id})
        })
        .then(doc => {
            if(!doc) throw new Error("Cannot find user with that ID.")
            response.json({success: true, data: {
                id: doc._id,
                username: doc.username,
                img: doc.img
            }})
        })
        .catch(err => {
            console.log("ERROR", err);
            response.json({ success: false, error: err.message });
        });
})

/* ------------------------------ Set User Image ----------------------------- */

router.post("/icon", (request, response) => {
    console.log("Requesting user info")

    let icon, fgColor, bgColor;
    icon = request.body.icon;
    fgColor = request.body.fgColor;
    bgColor = request.body.bgColor;

    if(icon == undefined || fgColor == undefined || bgColor == undefined) {
        response.json({ success: false, error: 'Request body missing info (needs icon, fgColor, bgColor)' });
        return;
    }

    let dbEntry = `${icon}.${fgColor}.${bgColor}`

    let user_id, db_users

    getUserID(request)
        .then(id => {
            if (id == undefined || id == null) throw new Error("User ID not found.");
            user_id = id;

            return dbp_users
        })
        .then(udb => {
            db_users = udb;
            return udb.findOne({_id: user_id})
        })
        .then(doc => {
            if(!doc) throw new Error("Cannot find user with that ID.")
            return db_users.update({_id: user_id},
                { $set: { img: dbEntry }},
                {})
        })
        .then(count => {
            if (count < 1) {
                throw new Error("Unable to update user icon in database");
            }
            console.log("USER: Icon successfully updated.");
            response.json({ success: true, data: dbEntry });
            saveDBToS3('users.db');
        })
        .catch(err => {
            console.log("ERROR", err);
            response.json({ success: false, error: err.message });
        });
})

/* -------------------------- Check if user exists -------------------------- */

router.get("/check", (request, response) => {
    getUserID(request);

});


/* ------------------------------ Export Router ----------------------------- */

module.exports = router;