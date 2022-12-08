// get the list of all users and render each one with a userListItemTemplate

let list = $("#userList")

fetch("/api/users/list")
    .then(res => {
        if(res.status != 200) throw new Error("Unable to fetch users.");
        return res.json();
    })
    .then(json => {
        if(json.success != true) throw new Error(json.error);
        // Pass each user into userListItemTemplate and add to the list
        json.data.forEach(user => {
            console.log(user)
            list.append($(userListItemTemplate({img: user.img, name: user.username, id:user.id})))
        })
        list.delegate("tr[data-id]", 'click', (event) => {
            let id = event.currentTarget.getAttribute("data-id");
            window.location.href = `/user?id=${id}`
        });
    })
    .catch(err => {
        console.log("Error", err.message);
    });