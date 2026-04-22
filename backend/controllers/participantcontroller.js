const Event = require('../models/Event');
const User = require('../models/User');
const bcrypt = require('bcryptjs')
const Registration = require('../models/Registration');
const nodemailer = require('nodemailer');
const crypto = require('crypto'); // built in node tool to generate ticket IDs

exports.getProfile = async (req, res) => {

    try {
        const user = await User.findById(req.user._id || req.user.id).select('-password').populate('followedclubs', 'firstname');
        res.json(user);
    } 
    
    catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.updateProfile = async (req, res) => {

    try {
        
        const { firstname, lastname, phonenumber, college, interests } = req.body;
        
        const user = await User.findById(req.user._id || req.user.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        user.firstname = firstname || user.firstname;
        user.lastname = lastname || user.lastname;
        user.phonenumber = phonenumber || user.phonenumber;
        user.college = college || user.college;
        
        if (interests) {
            user.interests = Array.isArray(interests) ? interests : interests.split(',').map(i => i.trim());
        }

        await user.save();
        res.json({ message: "Profile updated successfully!", user });
    } 
    
    catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.changePassword = async (req, res) => {

    try {

        const { oldPassword, newPassword } = req.body;
        const user = await User.findById(req.user._id || req.user.id);

        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) return res.status(400).json({ message: "Incorrect old password." });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();

        res.json({ message: "Password changed successfully!" });
    } 
    
    catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getPublishedEvents = async (req, res) => {

    try {

        const events = await Event.find({ status: 'Published' }).populate('organizer', 'firstname category').sort({ createdAt: -1 });
        res.json(events);
    } 
    
    catch (error) {
        console.error(" ERROR FETCHING FEED:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getEventDetails = async (req, res) => {

    try {

        const event = await Event.findById(req.params.id).populate('organizer', 'firstname category');
        if (!event) return res.status(404).json({ message: "Event not found" });
        res.json(event);
    } 
    
    catch (error) {
        console.error("Error fetching details:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.registerForEvent = async (req, res) => {

    try {

        const eventId = req.params.id;
        const userId = req.user._id || req.user.id;

        const event = await Event.findById(eventId);
        if (!event || event.status !== 'Published') {
            return res.status(400).json({ message: "Event is not available." });
        }

        if (new Date() > new Date(event.registrationdeadline)) {

            return res.status(400).json({ message: "Registration deadline has passed." });
        }

        if (event.limit && event.registrationCount >= event.limit) {

            return res.status(400).json({ 
                message: event.type === 'Merchandise' ? "Item is out of stock!" : "Event is fully booked!" 
            });
        }

        const ticketId = 'TKT-' + crypto.randomBytes(4).toString('hex').toUpperCase();

        const registration = new Registration({
            event: eventId,
            user: userId,
            type: event.type === 'Merchandise' ? 'Merchandise' : 'Normal',
            ticketId: ticketId,
            status: 'Registered'
        });

        await registration.save();

        event.registrationCount = (event.registrationCount || 0) + 1;
        await event.save();

        try {
            
            const user = await User.findById(userId);
            
            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS
                }
            });

            const mailOptions = {

                from: process.env.EMAIL_USER,
                to: user.email,
                subject: `Ticket Confirmed: ${event.name} `,
                html: `
                    <div style="font-family: sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 10px; max-width: 500px;">
                        <h2 style="color: #2563eb;">Ticket Confirmed! </h2>
                        <p>Hi ${user.firstname},</p>
                        <p>You have successfully registered for <strong>${event.name}</strong>.</p>
                        <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: center;">
                            <p style="margin: 0; font-size: 12px; color: #6b7280; text-transform: uppercase; font-weight: bold;">Your Ticket ID</p>
                            <p style="margin: 5px 0 0 0; font-size: 24px; font-weight: 900; color: #111827; letter-spacing: 2px;">${ticketId}</p>
                        </div>
                        <p>You can view your digital ticket and QR code anytime on your My Events Dashboard.</p>
                        <p style="color: #6b7280; font-size: 12px; margin-top: 30px;">Automated message from Felicity IIIT</p>
                    </div>
                `
            };

            await transporter.sendMail(mailOptions);
            console.log("Confirmation email successfully sent to", user.email);
        } 
        
        catch (emailError) {
            console.error("Registration succeeded, but email failed to send:", emailError);
        }

        res.json({ message: "Successfully Registered!", ticketId });

    } 
    
    catch (error) {

        if (error.code === 11000) {
            return res.status(400).json({ message: "You are already registered for this event!" });
        }
        console.error("Error registering:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getMyRegistrations = async (req, res) => {

    try {
        const userId = req.user._id || req.user.id;
        
        const registrations = await Registration.find({ user: userId })
            .populate({
                path: 'event',
                populate: { path: 'organizer', select: 'firstname' }
            })
            .sort({ createdAt: -1 });

        res.json(registrations);
    }

    catch (error) {
        console.error("Error fetching dashboard:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getOrganizers = async (req, res) => {

    try {
        const organizers = await User.find({ role: 'organizer' }).select('firstname category description email');
        
        const currentUser = await User.findById(req.user._id || req.user.id);
        
        res.json({
            organizers,
            followed: currentUser.followedclubs || []
        });
    }
    
    catch (error) {
        console.error("Error fetching clubs:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.toggleFollow = async (req, res) => {

    try {

        const organizerId = req.params.id;
        const user = await User.findById(req.user._id || req.user.id);
        
        const isFollowing = user.followedclubs.includes(organizerId);
        
        if (isFollowing) {
            user.followedclubs = user.followedclubs.filter(id => id.toString() !== organizerId);
        } 
        
        else {
            user.followedclubs.push(organizerId);
        }
        
        await user.save();
        res.json({ isFollowing: !isFollowing, followedclubs: user.followedclubs });
    } 
    
    catch (error) {
        console.error("Error toggling follow:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getOrganizerDetails = async (req, res) => {

    try {

        const organizer = await User.findById(req.params.id).select('firstname category description email');
        if (!organizer) return res.status(404).json({ message: "Organizer not found" });

        const events = await Event.find({ organizer: req.params.id, status: 'Published' }).sort({ date: 1 });
        
        const now = new Date();
        const upcomingEvents = events.filter(e => new Date(e.date) >= now);
        const pastEvents = events.filter(e => new Date(e.date) < now);

        res.json({ organizer, upcomingEvents, pastEvents });
    } 
    
    catch (error) {
        console.error("Error fetching club details:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.buyMerchandise = async (req, res) => {

    try {

        const eventId = req.params.id;
        const userId = req.user._id || req.user.id;

        if (!req.file) {
            return res.status(400).json({ message: "Payment proof screenshot is strictly required!" });
        }

        const existingReg = await Registration.findOne({ event: eventId, user: userId });
        if (existingReg) {
            return res.status(400).json({ message: "You have already placed an order for this merchandise!" });
        }

        const registration = new Registration({

            event: eventId,
            user: userId,
            type: 'Merchandise',
            status: 'Pending',
            paymentproof: req.file.filename
        });

        await registration.save();

        res.json({ message: "Payment proof uploaded successfully! Your order is Pending Approval." });

    } 
    
    catch (error) {
        console.error("Merch Error:", error);
        res.status(500).json({ message: "Server Error during merchandise checkout." });
    }
};