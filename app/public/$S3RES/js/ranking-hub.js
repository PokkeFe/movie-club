let $rankedTable = $("#yourRankingsTbody");
let $unrankedTable = $("#unrankedTbody");

let movies = {}, movies_list;
let user_movies;

loadMovies();

async function loadMovies() {
    $rankedTable.html('');
    $unrankedTable.html('');

    // start chain by getting movie data
    fetch("/api/movies")
        .then(res => {
            if(res.status != 200) throw new Error("Unable to fetch movies.");
            return res.json();
        })
        .then(json => {
            if(json.success != true) throw new Error(json.error);
            // set movies
            for(let movie of json.data) {
                movies[movie._id] = movie;
            }
            movies_list = json.data;
            // get user movie data
            return fetch("/api/user/movies");
        })
        .then(res => {
            if(res.status != 200) throw new Error("Unable to fetch user movies.");
            return res.json();
        })
        .then(json => {
            if(json.success != true) throw new Error(json.error);
            // set user movies
            user_movies = json.data;
            // populate tables
            populateLists();
        })
        .catch(err => {
            console.log("Error", err.message);
        });
}

function populateLists() {
    console.log("Populating list");
    unranked = movies_list.concat();
    for (let [i, id] of user_movies.entries()) {
        for (let [j, movie] of unranked.entries()) {
            if (movie._id == id) {
                addToRanked(movie, i + 1);
                unranked.splice(j, 1);
                break;
            }
        }
    }
    for (movie of unranked) {
        addToUnranked(movie);
    }
    
    $('#yourRankings').transition('fade down in', 100, () => {
        $('#unranked').transition('fade down in');
    })
}

function addToRanked(movie, pos) {
    let $row = $(hubRankedRowTemplate({
        index: pos,
        title: movie.title,
        date: movie.date.slice(0, 4),
        rating: movie.rating,
        id: movie._id
    }));

    $row.hide();
    $rankedTable.append($row);
    $row.transition('scale in');
}

function addToUnranked(movie) {
    let $row = $(hubUnrankedRowTemplate({
        title: movie.title,
        year: movie.date.slice(0, 4),
        id: movie._id
    }));

    $row.hide();
    $unrankedTable.append($row);
    $row.transition('scale in');
}

async function unrankMovie(id) {
    let data = {
        movie_id: id,
    }

    let options = {
        body: JSON.stringify(data),
        headers: {
            "Content-Type": "application/json",
        },
        method: "POST",
    }

    let response = await fetch("/api/user/unrank", options);
    let rdata = await response.json();

    if (rdata.success) {
        // movie is successfully removed
        $(`#ranked_${id}`).remove();
        let movie = movies[id];
        addToUnranked(movie);
    }
}
