const bcrypy = require("bcrypt");

exports.hashPassword = async (password) => {
    const salt = await bcrypy.genSalt(10);
    return await bcrypy.hash(password, salt);
}

exports.comparePassword = async (password, hashed) => {
    return await bcrypy.compare(password, hashed);
}


