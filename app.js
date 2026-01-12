if(process.env.NODE_ENV != "production"){
    require("dotenv").config();
}
// console.log(process.env.SECRET);

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const path = require("path");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const {MongoStore} = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/User.js");


const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");


const PORT = 8080;
const MONGO_URI = process.env.ATLASDB_URL

//mongoose connection
main().then((res) => {
    console.log("Connected to DB...");
}).catch((err) => {
    console.log(err);
});

async function main() {
    await mongoose.connect(MONGO_URI);
}

//middlewares
app.use(methodOverride("_method"));
app.use(express.urlencoded({extended: true}));
app.use(express.json());

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "public")));

const store = MongoStore.create({
    mongoUrl: MONGO_URI,
    crypto: {
        secret: process.env.SECRET,
    },
    
        touchAfter: 24 * 60 * 60,
});

store.on("error", () =>{
    console.log("ERROR in MONGO SESSION STORE", err);
});
const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7*24*60*60*1000,
        maxAge: 7*24*60*60*1000,
        httpOnly: true,
    },
};

// app.get("/", (req, res) => {
//     res.send("Heyyyy");
// });

app.use(session(sessionOptions));
app.use(flash());


app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());



app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
})


//listing router
app.use("/listings", listingRouter);

//review router
app.use("/listings/:id/reviews", reviewRouter);

//login / signup router
app.use("/", userRouter);


//all route
app.all('*splat', (req, res, next) =>{
    next(new ExpressError(404, "Page Not Found!"));
});

//error handler middleware
app.use((err, req, res, next) => {
    let { statusCode = 500, message = "something went wrong"} = err;
    res.status(statusCode).render("error.ejs", { message});
})

app.listen(PORT, () => {
    console.log("Listening...");
});