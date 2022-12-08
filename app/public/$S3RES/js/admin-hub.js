const $movieList = $('#movieList');
const $movieListTbody = $('tbody', $movieList);

function loadMovies() {
    // get movies
    fetch("/api/movies")
        .then(res => {
            if(res.status != 200) throw new Error("Unable to fetch movies.");
            return res.json();
        })
        .then(json => {
            if(json.success != true) throw new Error(json.error);
            // set movies
            for(let movie of json.data) {
                addMovieToList(movie);
            }
        })
}

function addMovieToList(movie) {
    let movieItem = adminHubMovieItemTemplate({
        title: movie.title,
        date: movie.date,
        id: movie._id
    });
    $movieListTbody.append(movieItem);
}

function removeMovie(id) {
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

    fetch('/api/admin/movie/remove', options)
        .then(res => {
            if(res.status != 200) throw new Error("Failed to fetch resource.")
            return res.json();
        })
        .then(json => {
            if(json.success != true) throw new Error(json.error);
            $("#movie_" + id).remove();
        })
        .catch(err => {
            console.log(err || "Unknown error.");
        })
}

loadMovies();