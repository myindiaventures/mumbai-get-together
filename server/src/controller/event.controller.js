import Event from "../model/event.model.js";

export const createEvent = async (req, res) => {
    try {
        const { title, description, date, time, venue, location, sellingPrice, discountedPrice, razorpayPaymentButtonId, isPaid, registrationRules, rules } = req.body;

        const newEvent = new Event({
            title,
            description,
            date,
            time,
            venue,
            location,
            sellingPrice,
            discountedPrice,
            razorpayPaymentButtonId,
            isPaid,
            registrationRules,
            rules
        });

        await newEvent.save();

        res.status(201).json({
            success: true,
            message: "Event created successfully.",
            data: newEvent
        });

    } catch (error) {
        res.status(error.name === 'ValidationError' ? 400 : 500).json({
            success: false,
            message: error.message || `Internal server error.`
        })
    }
}

export const getAllEvents = async (req, res) => {
    try {
        const events = await Event.find().sort({ date: 1, time: 1 });

        res.status(200).json({
            success: true,
            message: "Events retrieved successfully.",
            count: events.length,
            data: events
        })
    } catch (error) {
        res.status(error.code || 500).json({
            success: false,
            message: error.message || `Internal server error.`
        })
    }
}

export const getEventById = async (req, res) => {
    try {
        const eventId = String(req.params.eventId);

        if (!eventId) {
            return res.status(404).json({
                success: false,
                message: `event id is not mentioned.`
            })
        }

        const event = await Event.findOne({ eventId: eventId });

        if (!event) {
            return res.status(404).json({
                success: false,
                message: `Event not found.`
            })
        }

        res.status(200).json({
            success: true,
            message: `Event fetched successfully.`,
            data: event
        })

    } catch (error) {
        res.status(error.code || 500).json({
            success: false,
            message: error.message || `Error fetching event ${req.params.id}`
        })
    }
}

export const deleteEventById = async (req, res) => {
    try {
        const eventId = String(req.params.eventId);

        if (!eventId) {
            return res.status(404).json({
                success: false,
                message: `event id is not mentioned.`
            })
        }

        const event = await Event.deleteOne({ eventId: eventId });

        if (event.deletedCount === 0) {
            return res.status(404).json({
                success: false,
                message: `Event not found.`
            })
        }

        res.status(200).json({
            success: true,
            message: `Event deleted successfully.`,
            data: event
        })

    } catch (error) {
        res.status(error.code || 500).json({
            success: false,
            message: error.message || `Error fetching event ${req.params.id}`
        })
    }
}

export const deleteAllEvent = async (req, res) => {
    try {
        const events = await Event.deleteMany();

        if (events.deletedCount <= 0) {
            return res.status(404).json({
                success: false,
                message: `No events were deleted.`
            })
        }

        res.status(200).json({
            success: true,
            message: `Event deleted successfully.`,
            data: events
        })

    } catch (error) {
        res.status(error.code || 500).json({
            success: false,
            message: error.message || `Error fetching event ${req.params.id}`
        })
    }
}
