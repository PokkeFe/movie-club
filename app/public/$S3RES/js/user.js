let table = $("#moviesList")

let rankings, movies;

// First get the user data

fetch(`/api/user/movies?id=${table.attr('data-id')}`)
    .then(res => {
        return res.json()
    })
    .then(json => {
        if(!json.success) throw new Error("Couldn't get user data.")
        rankings = json.data;
        return fetch('/api/movies')
    })
    .then(res => {
        return res.json()
    })
    .then(json => {
        movies = json.data;
        populateMovieList();
    })
    .catch(err => {
        console.log(err.message)
    })

function populateMovieList() {
    let pos = 1
    rankings.forEach(ranking => {
        let found_movie = movies.find((movie) => {
            if(movie._id == ranking) return true;
            return false;
        })
        if(!found_movie) return;
        let template_options = {
            id: found_movie._id,
            index: pos,
            title: found_movie.title,
            date: found_movie.date,
            rating: found_movie.rating
        }
        let table_entry = $(userMoviesItemTemplate(template_options));
        table.append(table_entry)
        pos += 1
    })
}