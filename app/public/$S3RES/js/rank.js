$rankingContainer = $('#rankingContainer');
$sourceMovie = $('#sourceMovie');
$compareMovie = $('#compareMovie');

$betterButton = $('#betterButton');
$worseButton = $('#worseButton');

const urlParams = new URLSearchParams(window.location.search);
const source_id = urlParams.get('id');

if(source_id == null) document.location.href = '/';

// hide the page content
$rankingContainer.hide();

let movies, user_movies;
let min, max, mid;
let can_play;
setCanPlay(false);

loadMovies();

/* -------------------------------- Functions ------------------------------- */
function loadMovies() {
    fetch("/api/movies")
        .then(res => {
            if(res.status != 200) throw new Error("Failed movie request.");
            return res.json();
        })
        .then(json => {
            if(json.success != true) throw new Error("Failed to get movies.")
            movies = json.data;
            return fetch('/api/user/movies')
        })
        .then(res => {
            if(res.status != 200) throw new Error("Failed user movie request.");
            return res.json();
        })
        .then(json => {
            if(json.success != true) throw new Error("Failed to get user movies.")
            user_movies = json.data;
            // now movies and user rankings should be loaded
            // setup ranking
            setupRanking();
        })
        .catch(err => {
            console.log("ERROR", err.message);
        })
}

function setupRanking() {
    if(user_movies.length == 0) {
        submitRank(0);
    } else {
        min = 0;
        max = user_movies.length;
        mid = Math.floor(max / 2);
        renderMovie(source_id, $sourceMovie);
        renderMovie(user_movies[mid], $compareMovie);
        $rankingContainer.transition('fade up in');
        setCanPlay(true);
    }
}

// generate movie template from ID and place into container
function renderMovie(movie_id, container) {
    let movie = getMovieDetails(movie_id);

    let $item = $(rankItemTemplate({
        image_source: "https://image.tmdb.org/t/p/w200" + movie.poster_path,
        title: movie.title,
        overview: movie.overview
    }));

    container.append($item);
}

function getMovieDetails(movie_id) {
    for(let movie of movies) {
        if(movie._id == movie_id) {
            return movie;
        }
    }
    return null;
}

async function submitRank(position) {
    setCanPlay(false);
    let body = {
        position: position,
        movie_id: source_id
    }
    let options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    }
    fetch('/api/user/rank', options)
        .then(res => {
            if(res.status != 200) throw new Error("Failed rank request.");
            return res.json();
        })
        .then(json => {
            if(json.success != true) {
                throw new Error("Failed to rank.");
            }
            document.location.href='/ranks';
        })
        .catch(err => {
            console.log('ERROR', err.message);
        })
}

function checkState() {
    if(max <= min) {
        $rankingContainer.transition('fade out');
        submitRank(mid);
        return;
    } else {
        // transition current item out
        $compareMovie.transition({
            animation: 'zoom out',
            duration: '0.5s',
            onComplete: () => {
                $compareMovie.html('');
                renderMovie(user_movies[mid], $compareMovie);
                $compareMovie.transition({
                    animation: 'zoom in',
                    duration: '0.5s',
                    onComplete: () => {
                        setCanPlay(true);
                    }
                })
            }
        })
    }
}

function setCanPlay(state) {
    // toggle button behaviors
    if(state == true) {
        $betterButton.removeClass('disabled');
        $worseButton.removeClass('disabled');
        can_play = true;
    } else {
        can_play = false;
        $betterButton.addClass('disabled');
        $worseButton.addClass('disabled');
    }
}

/* --------------------------------- Buttons -------------------------------- */

function worseButton() {
    if(can_play){
        setCanPlay(false);
        min = mid + 1;
        mid = Math.floor((max - min) / 2) + min;
        checkState();
    }
}

function betterButton() {
    if(can_play){
        setCanPlay(false);
        max = mid;
        mid = Math.floor((max - min) / 2) + min;
        checkState();
    }
}