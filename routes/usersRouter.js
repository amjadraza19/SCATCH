const express = require("express");
const router = express.Router();
const isLoggedin = require("../middleware/isLoggedin");
const {registerUser, loginUser, logout} = require("../controllers/authController")

router.get("/", function (req, res){
    res.send("hey it is working")
});

router.post("/register", registerUser);

router.post("/login", loginUser)

router.get("/logout", logout)

module.exports = router;