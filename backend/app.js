const path = require("path");
const express = require("express");
const session = require("express-session");
const seed = require("./config/seed");
const { attachUser } = require("./middleware/auth");
const { ROLE_NAMES } = require("./config/roles");
const { esc } = require("./utils/html");

seed(); // crée les données de démonstration si la base est vide

const app = express();
app.set("trust proxy", 1);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "../frontend/views"));
app.locals.esc = esc;
app.locals.ROLE_NAMES = ROLE_NAMES;

app.use(express.static(path.join(__dirname, "../frontend/public")));
app.use(express.urlencoded({ extended: false }));
app.use(session({ secret: process.env.SECRET_KEY || "dev-secret-change-me", resave: false, saveUninitialized: false, cookie: { sameSite: "lax" } }));
app.use(attachUser);
app.use(require("./routes"));

module.exports = app;
