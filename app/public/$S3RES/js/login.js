const $messageBox = $('#messageBox');

const loginForm = document.forms['formLogin'];
const createForm = document.forms['formCreate'];

const $loginButton = $(loginForm['login']);
const $createButton = $(createForm['create']);

const username_regex = /^[a-z0-9\s_-]*$/gi
const password_regex = /^[a-z0-9\s!@#$%^&*]*$/gi

let hasSubmitted = false;

/* ------------------------ Hook functions to buttons ----------------------- */

$loginButton.click(() => {
    submitLoginForm();
});

$createButton.click(() => {
    submitCreateForm();
})

/* -------------------------------- Functions ------------------------------- */

async function submitLoginForm() {
    if(hasSubmitted) return;

    // set to loading
    setLoading(true);

    // clear message box
    $messageBox.html('');

    // get data
    let username = loginForm['username'].value;
    let password = loginForm['password'].value;

    // locally validate data
    if(!isValidUserDetails(username, password)) {
        setLoading(false);
        return;
    }
    
    // prepare request
    let body = {
        username: username,
        password: password
    }

    let options = {
        method: "POST",
        body: JSON.stringify(body),
        headers: {
            'Content-Type': 'application/json'
        }
    }

    // submit
    fetch("/api/auth/login", options)
        .then(res => {
            if(res.status != 200) throw new Error("Failed to fetch resource.");
            return res.json();
        })
        .then(json => {
            if(json.success != true) throw new Error(json.error);
            // login successful
            setLoading(false);
            document.location.href = '/';
        })
        .catch(err => {
            displayErrorMessage(err);
            setLoading(false);
        })
}

async function submitCreateForm() {
    if(hasSubmitted) return;

    // set to loading
    setLoading(true);

    // clear message box
    $messageBox.html('');

    // get data
    let username = createForm['username'].value;
    let password = createForm['password'].value;

    // locally validate data
    if(!isValidUserDetails(username, password)) {
        setLoading(false);
        return;
    }

    // prepare request
    let body = {
        username: username,
        password: password
    }

    let options = {
        method: "POST",
        body: JSON.stringify(body),
        headers: {
            'Content-Type': 'application/json'
        }
    }

    // submit
    fetch("/api/auth/create", options)
        .then(res => {
            if(res.status != 200) throw new Error("Failed to fetch resource.");
            return res.json();
        })
        .then(json => {
            if(json.success != true) throw new Error(json.error);
            // create successful
            createForm['username'].value = '';
            createForm['password'].value = '';
            $successMessage = messageTemplate({message: "Account created successfully.", header: "Congrats!", icon: 'glass cheers'});
            $messageBox.append($successMessage);
            setLoading(false);
        })
        .catch(err => {
            displayErrorMessage(err);
            setLoading(false);
        })
}

function isValidUserDetails(user, pass) {
    if(!user) {
        displayErrorMessage("User field empty.")
        return false;
    }
    if(user.length < 4) {
        displayErrorMessage("Username too short.")
        return false;
    }
    if(user.length > 20) {
        displayErrorMessage("Username too long.")
        return false;
    }
    username_regex.lastIndex = 0;
    if(!username_regex.test(user)) {
        displayErrorMessage("User contains disallowed characters.")
        return false;
    }

    if(!pass) {
        displayErrorMessage("Password field empty.")
        return false;
    }
    if(pass.length < 8) {
        displayErrorMessage("Password too short.")
        return false;
    }
    if(pass.length > 100) {
        displayErrorMessage("Password too long.")
        return false;
    }
    password_regex.lastIndex = 0;
    if(!password_regex.test(pass)) {
        displayErrorMessage("Password contains disallowed characters.")
        return false;
    }

    return true;
}

function displayErrorMessage(message) {
    let $emsg = $(messageTemplate({message: message, header: 'Uh oh!', icon: "bomb"}));
    $emsg.hide();
    $messageBox.append($emsg);
    $emsg.transition('zoom in');
}

function setLoading(isLoading) {
    if(isLoading) {
        // loading true
        hasSubmitted = true;
        $loginButton.addClass('disabled loading');
        $createButton.addClass('disabled loading');
    } else {
        // loading false
        hasSubmitted = false;
        $loginButton.removeClass('disabled loading');
        $createButton.removeClass('disabled loading');

    }
}