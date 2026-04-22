const Event = require('../models/Event');
const User = require('../models/User');
const Registration = require('../models/Registration');
const axios = require('axios');
const nodemailer = require('nodemailer');

exports.createEvent = async (req, res) => {

    try {
        
        const organizerId = req.user._id || req.user.id; 
        
        if (!organizerId) {
            return res.status(401).json({ message: "Unauthorized: Organizer ID missing from token" });
        }

        const { 
            name, description, type, eligibility, tags, 
            date, enddate, registrationdeadline, location, 
            limit, price, customForm, merchandiseDetails 
        } = req.body;

        const newEvent = new Event({
            organizer: organizerId,
            name,
            description,
            type,
            eligibility,
            tags,
            date,
            enddate,
            registrationdeadline,
            location,
            limit,
            price,
            customForm: customForm || [],
            merchandiseDetails: merchandiseDetails || [],
            status: 'Draft'
        });

        await newEvent.save();
        res.status(201).json({ message: "Event Draft Created Successfully", event: newEvent });
    }

    catch (error) {

        console.error(" ERROR CREATING EVENT:", error);
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

exports.getMyEvents = async (req, res) => {

    try {

        const organizerId = req.user._id || req.user.id;
        const events = await Event.find({ organizer: organizerId }).sort({ createdAt: -1 });
        res.json(events);
    } 
    
    catch (error) {
        
        console.error(" ERROR FETCHING EVENTS:", error.message);
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

exports.updateEvent = async (req, res) => {
    
    try {

        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ message: "Event not found" });

        const organizerId = req.user._id || req.user.id;
        

        if (event.organizer.toString() !== organizerId.toString()) {
            return res.status(403).json({ message: "Unauthorized to edit this event" });
        }

        const updates = req.body;

        const previousStatus = event.status;

        if (event.registrationCount > 0 && updates.customForm) {
            return res.status(400).json({ message: "Cannot edit custom form after receiving registrations." });
        }
    
        if (event.status === 'Ongoing' || event.status === 'Completed') {
    
            if (updates.status && ['Closed', 'Completed'].includes(updates.status)) {

                event.status = updates.status;
                await event.save();
                return res.json({ message: "Status updated successfully", event });
            }

            return res.status(400).json({ message: "Ongoing/Completed events cannot be edited. You can only update the status." });
        }

        if (event.status === 'Published') {

            const allowedUpdates = {};
            if (updates.description) allowedUpdates.description = updates.description;
            if (updates.registrationdeadline) allowedUpdates.registrationdeadline = updates.registrationdeadline;
            
        
            if (updates.limit && updates.limit > event.limit) {
                allowedUpdates.limit = updates.limit;
            }
            
            if (updates.status === 'Closed') {
                allowedUpdates.status = 'Closed';
            }

            Object.assign(event, allowedUpdates);
            await event.save();
            return res.json({ message: "Published event updated with restricted rules", event });
        }

        if (event.status === 'Draft') {

            Object.assign(event, updates);
            await event.save();

            if (previousStatus === 'Draft' && updates.status === 'Published') {

                try {
                    
                    const organizer = await User.findById(organizerId);
                    
                    if (organizer && organizer.discordWebhook && organizer.discordWebhook.startsWith('http')) {

                        const discordMessage = {

                            content: " **New Event Alert!**",
                            embeds: [{

                                title: ` ${event.name}`,
                                description: `**${organizer.firstname}** just announced a new event!\n\n${event.description}`,
                                color: 3447003,
                                fields: [
                                    { name: " Date", value: new Date(event.date).toLocaleDateString(), inline: true },
                                    { name: " Eligibility", value: event.eligibility || "Open to All", inline: true }
                                ],
                                footer: { text: "Register now on the Felicity Portal!" }
                            }]
                        };

                        axios.post(organizer.discordWebhook, discordMessage)
                            .then(() => console.log(" Discord webhook sent!"))
                            .catch(err => console.error(" Discord webhook failed:", err.message));
                    }
                } 
                
                catch (err) {
                    console.error("Failed to process Discord Webhook:", err);
                }
            }

            return res.json({ message: "Event updated successfully", event });
        }

    } 
    
    catch (error) {
        console.error(" ERROR EDITING EVENT:", error.message);
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

exports.getEventById = async (req, res) => {

    try {

        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ message: "Event not found" });
        res.json(event);
    } 
    
    catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getEventParticipants = async (req, res) => {

    try {
        
        const eventId = req.params.id;

        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ message: "Event not found" });
        }
        
        if (event.organizer.toString() !== (req.user._id || req.user.id).toString()) {
            return res.status(403).json({ message: "Not authorized to view these participants" });
        }

        const registrations = await Registration.find({ event: eventId })
            .populate('user', 'name email')
            .sort({ createdAt: -1 });

        const formattedParticipants = registrations.map(reg => ({

            _id: reg._id,
            name: reg.user?.name || "Unknown User",
            email: reg.user?.email || "No Email",
            createdAt: reg.createdAt,
            paymentStatus: reg.status === 'Registered' ? 'Paid' : 'Pending',
            attendance: reg.status === 'Completed', 
            ticketId: reg.ticketId

        }));

        res.json(formattedParticipants);
    }
    
    catch (error) {
        console.error(" ERROR FETCHING PARTICIPANTS:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.checkInParticipant = async (req, res) => {

    try {
        const { ticketId, eventId } = req.body;

        const registration = await Registration.findOne({ ticketId: ticketId, event: eventId }).populate('user', 'firstname lastname');

        if (!registration) {
            return res.status(404).json({ message: "Invalid Ticket! This ticket does not belong to this event." });
        }

        if (registration.attendance === true) {
            return res.status(400).json({ 
                message: `Duplicate Scan! ${registration.user.firstname} is already checked in.` 
            });
        }

        registration.attendance = true;
        await registration.save();

        res.json({ message: `Success! ${registration.user.firstname} ${registration.user.lastname} checked in.` });

    } 
    
    catch (error) {
        console.error("Scanner Error:", error);
        res.status(500).json({ message: "Server Error during scan." });
    }
};

exports.getMerchOrders = async (req, res) => {

    try {

        const orders = await Registration.find({ event: req.params.id, type: 'Merchandise' }).populate('user', 'firstname lastname email').sort({ createdAt: -1 });
        res.json(orders);
    } 
    
    catch (error) {
        res.status(500).json({ message: "Server Error fetching orders." });
    }
};

exports.updateMerchOrderStatus = async (req, res) => {

    try {

        const { status } = req.body;
        const registration = await Registration.findById(req.params.regId).populate('user', 'firstname email').populate('event', 'name');

        if (!registration) return res.status(404).json({ message: "Order not found." });

        registration.status = status;
        await registration.save();

        if (status === 'Approved') {

            try {

                const transporter = nodemailer.createTransport({
                    service: 'gmail',
                    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
                });

                const mailOptions = {

                    from: process.env.EMAIL_USER,
                    to: registration.user.email,
                    subject: `Merchandise Approved: ${registration.event.name} 🎉`,
                    html: `
                        <div style="font-family: sans-serif; padding: 20px;">
                            <h2 style="color: #16a34a;">Payment Approved! ✅</h2>
                            <p>Hi ${registration.user.firstname},</p>
                            <p>Your payment for <strong>${registration.event.name}</strong> has been verified by the organizer.</p>
                            <p>Your Ticket ID is: <strong>${registration.ticketId}</strong></p>
                            <p>You can now view your QR code on your dashboard.</p>
                        </div>
                    `
                };

                await transporter.sendMail(mailOptions);
            } 
            
            catch (emailErr) {
                console.error("Email failed to send, but order was approved.", emailErr);
            }
        }

        res.json({ message: `Order successfully marked as ${status}!` });
    } 
    
    catch (error) {
        res.status(500).json({ message: "Server Error updating status." });
    }
};