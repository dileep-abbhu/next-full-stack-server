const jwt = require("jsonwebtoken");
const User = require("../models/user");

exports.requireSignIn = (req, res, next) => {
    try {
        const decoded = jwt.verify(
        req.headers.authorization, 
        process.env.JWT_SECRETE
    );
        req.user = decoded;
        next();
    }
    catch (err) {
        console.log(err);
        return res.status(401).json({ error: "Token Expired or Unauthorized" });
    }
}

exports.isAdmin =  async (req, res, next) => { 
    try {
        const user = await User.findById(req.user._id);
        if (user.role !== "admin") {
            return res.status(401).json({ error: "Admin resource, Access denied"})
        }
        else{
            next();
        }
    }
    catch (err) {
        console.log(err);
        return res.status(401).json({ error: "Admin resource, Access denied"})
    }
}











