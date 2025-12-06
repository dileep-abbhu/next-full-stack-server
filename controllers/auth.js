const { hashPassword,comparePassword } = require("../helpers/auth");
const User = require("../models/user");
const validator = require("email-validator");
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
    try {
        
    // destructure request body
    const { name, email, password } = req.body;

    // validation
    if (!name || name.trim() === "") {
        return res.status(400).json({ error: "Name is required" });
    }
    if (!password || password.length < 6) {
        return res.status(400).json({ error: "Password is required and should be at least 6 characters long" });
    }
    if (!validator.validate(email)) {
        return res.status(400).json({ error: "Valid email is required" });
    }
    // check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return res.status(400).json({ error: "Email is already taken" });
    }

    // hash password
    const hashedPassword = await hashPassword(password);

    // create new user
    const user = await new User({
        name,
        email,
        password: hashedPassword
    }).save();

    // generate JWT token
    const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRETE, {
    expiresIn: "7d" 
    });

    user.password = undefined;

    // save user to database
    res.json({ user, token });

    }
    catch (err) {
        console.log(err);
        return res.status(400).json({ error: "Something went wrong. Try again." });
    }
}

exports.login = async (req, res) => {
    try {
        
    const { email, password } = req.body;
    // find the user by email
    const user = await User.findOne({ email });
    if (!user) {
        return res.status(400).json({ error: "No user found with this email" });
    }
    // compare password
    const match = await comparePassword(password, user.password);
    if (!match) {
        return res.status(400).json({ error: "Wrong password" });
    }
    // generate JWT token
    const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRETE, {
        expiresIn: "7d"
    });   
    user.password = undefined;
    res.json({ user, token });
    }
    
    catch(err) {
        console.log(err);
        return res.status(400).json({ error: "Something went wrong. Try again." });
    }
}

