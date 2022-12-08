# Movie Club

## API Reference


### /api/user
*Deals with user-specific ranking or profile information*

**/rank** ```post``` Rank a movie for the session's user

```
req {
    position (int) -> position to insert the movie to
    movie_id (int) -> id of the movie to insert
}

res {

}
```

**/unrank** ```post``` Unrank a movie for the session's user

**/movies** ```get``` Gets a user's list of ranked movies

```
query {
    (optional) id -> id of the user to get ranked movies for. defaults to session user
}

res {
    success -> (boolean) determines success of request
    (on success) data -> (list) list of ranked movies
    (on fail) error -> (string) error message
}
```

<hr>

### /api/users
*Relates to information on sets of users, or utilities that affect all users*

**/list** ```get``` Gets a list of all site users <span style='background-color: red;color: white'>```not implemented```</span>
```
res {
    success -> (boolean) determines success of request
    (on success) data -> (list) of objects of structure {username, id}
    (on fail) error -> (string) error message
}
```

<hr>

### /api/admin
*Concerns endpoints related to site administration*

<hr>

### /api/auth
*Handles user creation and authentication*