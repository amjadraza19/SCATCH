const userModel = require("../models/user-model");
const bcrypt = require("bcrypt");
const { generateToken } = require("../utils/generateToken");

module.exports.registerUser = async function (req, res) {
  try {
    let { email, password, fullname } = req.body;

    let existingUser = await userModel.findOne({ email });
    if (existingUser) {
      req.flash("error", "You already have an account, please login");
      return res.redirect("/");
    }

    const hash = await bcrypt.hash(password, 10);

    let user = await userModel.create({
      email,
      password: hash,
      fullname
    });

    const token = generateToken(user);

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false
    });

    req.flash("success", "Account created successfully");
    return res.redirect("/shop");

  } catch (err) {
    console.error(err);
    req.flash("error", "Registration failed");
    res.redirect("/");
  }
};

module.exports.loginUser = async function (req, res) {
  try {
    let { email, password } = req.body;

    let user = await userModel.findOne({ email });
    if (!user) {
      req.flash("error", "Email or password incorrect");
      return res.redirect("/");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      req.flash("error", "Email or password incorrect");
      return res.redirect("/");
    }

    const token = generateToken(user);

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false
    });

    return res.redirect("/shop");

  } catch (err) {
    console.error(err);
    req.flash("error", "Login failed");
    res.redirect("/");
  }
};

module.exports.logout = function (req, res) {
  res.clearCookie("token");
  req.flash("success", "Logged out");
  res.redirect("/");
};
