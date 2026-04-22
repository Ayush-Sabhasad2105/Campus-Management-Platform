const User = require('../models/User');
const bcrypt = require('bcryptjs');
const PasswordReset = require('../models/PasswordReset');
const crypto = require('crypto');

exports.addorganizer = async (req, res) => {

    try {

        const { firstname, email, category, organizername } = req.body;

        const userexists = await User.findOne({ email });

        if (userexists) {
            return res.status(400).json({ message: "User already exists" });
        }

        const generatepassword = Math.random().toString(36).slice(-8);

        const salt = await bcrypt.genSalt(10);
        const hashedpassword = await bcrypt.hash(generatepassword, salt);

        const organizer = await User.create({

            firstname,
            email,
            password: hashedpassword,
            role: 'organizer',
            category : category || 'General',
            organizername: organizername || firstname

        });

        res.status(201).json({

            message: "Organizer created successfully", organizer, 
            credentials: { email, password: generatepassword }

        });
    }

    catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

exports.getallusers = async (req, res) => {

    try {
        
        const users = await User.find({role: 'organizer' }).select('-password');
        res.json(users);
    } 
    
    catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.deleteorganizer = async(req, res) => {

    try{

        const user = await User.findByIdAndDelete(req.params.id);

        if(!user){

            return res.status(404).json({message:"Organizer not found"});
        }

        res.json({message: "Organizer successfully removed" });
    }

    catch(error){
        res.status(500).json({message: "Server error"});
    }
};

exports.toggleDisableOrganizer = async (req, res) => {

    try {
        
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "Organizer not found" });
        
        user.isArchived = !user.isArchived;
        await user.save();
        
        res.json({ message: `Organizer successfully ${user.isArchived ? 'disabled' : 'enabled'}` });
    } 
    
    catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getPasswordResets = async (req, res) => {

    try {

        const requests = await PasswordReset.find().sort({ createdAt: -1 });
        res.json(requests);
    } 
    
    catch (error) {
        res.status(500).json({ message: "Server Error fetching reset requests." });
    }
};

exports.processPasswordReset = async (req, res) => {

    try {

        const { status, adminComment } = req.body;
        const resetRequest = await PasswordReset.findById(req.params.id);
        
        if (!resetRequest) return res.status(404).json({ message: "Request not found." });

        resetRequest.status = status;
        resetRequest.adminComment = adminComment || '';

        if (status === 'Approved') {

            const user = await User.findOne({ email: resetRequest.email });
            if (user) {
        
                const newPassword = crypto.randomBytes(4).toString('hex');
                
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(newPassword, salt);
                await user.save();

                resetRequest.generatedPassword = newPassword;
            }
        }

        await resetRequest.save();
        res.json({ 
            message: `Request ${status}!`, 
            generatedPassword: resetRequest.generatedPassword 
        });

    }
    
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error processing request." });
    }
};