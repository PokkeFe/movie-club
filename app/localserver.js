require('dotenv').config();
const app = require('./app');


const PORT = parseInt(process.env.PORT);
const TMDB_API_KEY = process.env.TMDB_API_KEY;


app.listen(PORT, () => {
    console.log(`App listening on http://localhost:${PORT}`);
})