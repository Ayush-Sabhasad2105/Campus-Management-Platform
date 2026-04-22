const user = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const PasswordReset = require('../models/PasswordReset');

exports.registeruser = async (req, res) => {

    try {

        const { firstname, lastname, email, password, phonenumber, isIIIT, collegename, rollnumber } = req.body;
        const existinguser = await user.findOne({ email });

        if (existinguser) return res.status(400).json({ message: "User already exits" });

        // IIIT validation
        if (isIIIT) {

            const isValidIIIT = email.endsWith('@iiit.ac.in') || email.endsWith('@students.iiit.ac.in') || email.endsWith('@research.iiit.ac.in');

            if (!isValidIIIT) {

                return res.status(400).json({ message: "Invalid IIIT email domain." });
            }
        }

        // password hashing
        const salt = await bcrypt.genSalt(10);
        const hashedpass = await bcrypt.hash(password, salt);

        const newUser = new user({

            firstname,
            lastname,
            email,
            password: hashedpass,
            role: 'participant',
            phonenumber,
            isIIIT,
            collegename,
            rollnumber

        });

        await newUser.save();
        res.status(201).json({ message: "Registration successful! Please login." });

    }

    catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

exports.loginuser = async (req, res) => {

    try {

        const { email, password } = req.body;

        const foundUser = await user.findOne({ email }).select('+password');

        if (!foundUser) {

            return res.status(400).json({ message: "Invalid email or password" });
        }

        if (foundUser.isArchived) {

            return res.status(403).json({ message: "Your account has been disabled by the Admin." });
        }

        const ismatch = await bcrypt.compare(password, foundUser.password);

        if (!ismatch) {

            return res.status(400).json({ message: "Invalid email or password" });
        }

        const token = jwt.sign(

            { id: foundUser._id, role: foundUser.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({

            token,
            user: {
                id: foundUser._id,
                firstname: foundUser.firstname,
                email: foundUser.email,
                role: foundUser.role
            }
        });
    }

    catch (error) {

        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

exports.requestPasswordReset = async (req, res) => {

    try {

        const { email, clubName, reason } = req.body;

        const User = await user.findOne({ email });
        if (!User) return res.status(404).json({ message: "No account found with that email." });

        const resetRequest = new PasswordReset({

            email,
            clubName,
            reason
        });

        await resetRequest.save();
        res.json({ message: "Password reset request sent to the Admin successfully!" });

    } 
    
    catch (error) {
        res.status(500).json({ message: "Server Error during reset request." });
    }
};

