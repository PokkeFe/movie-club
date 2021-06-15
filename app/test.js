const https = require('https');
const dotenv = require('dotenv');
dotenv.config();

let res, i = 0;

const username_regex = /^[a-z0-9\s_-]*$/gi
const password_regex = /^[a-z0-9\s!@#$%^&*]*$/gi

res = username_regex.test("^a(^");
console.log(i, res);
username_regex.lastIndex = 0;
i++;

res = username_regex.test("hello world");
console.log(i, res);
username_regex.lastIndex = 0;
i++;

res = username_regex.test("come in baby!");
console.log(i, res);
username_regex.lastIndex = 0;
i++;