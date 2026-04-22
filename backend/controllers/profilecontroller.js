const User = require('../models/User');

exports.getProfile = async (req, res) => {

    try {
        const userId = req.user._id || req.user.id;
        const user = await User.findById(userId).select('-password');
        res.json(user);
    } 
    
    catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.updateProfile = async (req, res) => {

    try {
        const userId = req.user._id || req.user.id;
        const { firstname, category, description, contactEmail, contactNumber, discordWebhook } = req.body;
        
        const updatedUser = await User.findByIdAndUpdate(

            userId,
            { 
                firstname, 
                category, 
                description, 
                contactEmail, 
                contactNumber, 
                discordWebhook 
            },

            { new: true, runValidators: true }
        ).select('-password');

        res.json({ message: "Profile Updated Successfully!", user: updatedUser });
    } 
    
    catch (error) {
        console.error(" ERROR UPDATING PROFILE:", error);
        res.status(500).json({ message: "Server Error" });
    }
};