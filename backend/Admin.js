const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const user = require('./models/User');
require('dotenv').config();

const createadmin = async () => {

    try {

        await mongoose.connect(process.env.MONGO_URL);

        const adminemail = "admin@felicity.iiit.ac.in";
        const adminexist = await user.findOne({ email: adminemail });

        if (adminexist) {
            console.log("  Admin already exists. No changes made.");
            process.exit();
        }

        const salt = await bcrypt.genSalt(10);
        const hashedpassword = await bcrypt.hash("adminfelicity123", salt);

        await user.create({

            firstname: "Super",
            lastname: "Admin",
            email: adminemail,
            password: hashedpassword,
            role: "admin",
            isIIIT: true

        });

        console.log(" Admin Account Created Successfully!");
        process.exit();
    }

    catch (error) {
        console.error(" Error:", error);
        process.exit(1);
    }
};

createadmin();