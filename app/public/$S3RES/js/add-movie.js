const $resultFormContainer = $('#resultFormContainer');
const $resultCardContainer = $('#resultCardContainer');
const $messageHolder = $('#messageHolder');

const searchForm = document.forms["formSearch"];

let hasSubmitted = false;

/* -------------------------------- Functions ------------------------------- */

function searchForTitle(title, page) {
    if(!hasSubmitted) {
        // toggle hasSubmitted
        hasSubmitted = true;

        // disable submit button
        searchForm['search'].classList.add('disabled');

        // clear out boxes
        $messageHolder.html('');
        $resultFormContainer.html('');
        $resultCardContainer.html('');

        // create loading message
        let $loadingMessage = messageTemplate({
            icon: 'notched circle loading',
            header: 'Just one second',
            message: "We're fetching that content for you."
        })
        $messageHolder.append($loadingMessage);

        // generate request data
        let body = {
            title: title,
            page: page
        }

        let options = {
            method: "POST",
            body: JSON.stringify(body),
            headers: {
                'Content-Type': 'application/json'
            }
        }

        // make resource request
        fetch("/api/admin/tmdb/query", options)
            .then(response => {
                if(response.status == 200) {
                    return response.json();
                } else {
                    throw new Error("Failed to fetch resource.");
                }
            })
            .then(result => {
                // if the result is false, throw error
                if(result.success == false) {
                    throw new Error(result.error || 'Unknown error.');
                }
                // generate body from result data
                let data = JSON.parse(result.data);

                let page = parseInt(data.page);
                let total_pages = parseInt(data.total_pages);

                // generate navigation
                $navi = $(addMovieFormTemplate({
                    title: data.title,
                    page: data.page,
                    maxPages: data.total_pages,
                    prevEnabled: (page > 1),
                    nextEnabled: (page < total_pages)    
                }));

                $resultFormContainer.append($navi);

                let pageForm = document.forms['pageForm'];
                let form_title = pageForm["title"].value;
                let form_page = parseInt(pageForm["page"].value);

                $prevButton = $("button[name='previous']", $navi);
                $prevButton.on('click', () => {
                    searchForTitle(form_title, form_page - 1);
                })
                $nextButton = $("button[name='next']", $navi);
                $nextButton.on('click', () => {
                    searchForTitle(form_title, form_page + 1);
                })
                   
                // generate cards
                data.results.forEach(entry => {
                    // get relevant data
                    let title = entry.title;
                    let image;
                    if(entry.poster_path != null) {
                        image = "https://image.tmdb.org/t/p/w200/" + entry.poster_path;
                    } else {
                        image = '/$S3RES/img/default_poster.jpg';
                    }
                    let overview = entry.overview;
                    let id = entry.id;

                    // create card object
                    let $card = $(addMovieCardTemplate({
                        image: image,
                        title: title,
                        overview: overview
                    }));
                    
                    let $addButton = $('button[name=add]', $card);
                    $addButton.click(_ => {
                        addMovie(id);
                    })

                    // append to results container
                    $resultCardContainer.append($card);

                });
                // remove messages
                $messageHolder.html('');
                searchForm['search'].classList.remove('disabled');
                hasSubmitted = false;
            })
            .catch(err => {
                // create error message
                let $errorMessage = $(messageTemplate({
                    icon: 'bomb',
                    header: 'Uh oh!',
                    message: err
                }));

                // clear message box
                $messageHolder.html('');

                // append error message
                $messageHolder.append($errorMessage);

                // set hassubmitted to false and enable button
                hasSubmitted = false
                searchForm['search'].classList.remove('disabled');
            }) 
    }
}

function addMovie(id) {
    if(!hasSubmitted) {
        hasSubmitted = true;
        // hide results containers while loading
        $resultCardContainer.hide();
        $resultFormContainer.hide();

        // create loading message
        let $loadingMessage = messageTemplate({
            icon: 'notched circle loading',
            header: 'Just one second',
            message: "We're fetching that content for you."
        })
        $messageHolder.html('');
        $messageHolder.append($loadingMessage);

        let body = {
            id: id
        }
        
        let options = {
            method: "POST",
            body: JSON.stringify(body),
            headers: {
                'Content-Type': 'application/json'
            }
        }

        fetch("/api/admin/movie/add", options)
            .then(res => {
                if(res.status != 200) throw new Error("Failed to fetch resource.")
                return res.json();
            })
            .then(json => {
                if(json.success != true) throw new Error(json.error);
                // movie successfully added

                // remove containers
                $resultCardContainer.html('');
                $resultFormContainer.html('');
                $resultCardContainer.show();
                $resultFormContainer.show();

                // create success message
                let $successMessage = $(messageTemplate({
                    icon: 'toast',
                    header: 'Yay!',
                    message: 'Movie successfully added.'
                }));

                // clear message box
                $messageHolder.html('');

                // append message
                $messageHolder.append($successMessage);

                hasSubmitted = false;
            })
            .catch(err => {
                // unhide containers
                $resultCardContainer.transition('fade left in');
                $resultFormContainer.transition('fade left in');

                // create error message
                let $errorMessage = $(messageTemplate({
                    icon: 'bomb',
                    header: 'Uh oh!',
                    message: err
                }));

                // clear message box
                $messageHolder.html('');

                // append error message
                $messageHolder.append($errorMessage);
                hasSubmitted = false;
            })
    }
}

/* ------------------------------ Attach Events ----------------------------- */

$(searchForm['search']).click(() => {
    let title = searchForm["inputTitle"].value;
    searchForTitle(title, 1);
});