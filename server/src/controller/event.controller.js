import Event from "../model/event.model.js";
import Booking from '../model/booking.model.js';
import mongoose from 'mongoose';
import { BOOKING_STATUS } from '../constant/constant.js';

const eventFields = ['title', 'description', 'date', 'time', 'venue', 'location', 'sellingPrice', 'discountedPrice', 'processingFee', 'razorpayPaymentButtonId', 'isPaid', 'registrationRules', 'rules'];
const registrationFields = ['minAge', 'maxAge', 'requireGender'];

export const createEvent = async (req, res) => {
    try {
        const { title, description, date, time, venue, location, sellingPrice, discountedPrice, processingFee, razorpayPaymentButtonId, isPaid, registrationRules, rules } = req.body;

        const newEvent = new Event({
            title,
            description,
            date,
            time,
            venue,
            location,
            sellingPrice,
            discountedPrice,
            processingFee,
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

export const updateEventById = async (req, res) => {
    const eventId = String(req.params.eventId || '').trim();
    const body = req.body;
    if (!eventId || !body || typeof body !== 'object' || Array.isArray(body) || !Object.keys(body).length) {
        return res.status(400).json({ success: false, message: 'Provide an event ID and at least one field to update.' });
    }
    const { updatePendingPaymentAmounts = false, registrationRules, ...updates } = body;
    if (typeof updatePendingPaymentAmounts !== 'boolean' || Object.keys(updates).some(field => !eventFields.includes(field))) {
        return res.status(400).json({ success: false, message: 'The request contains an unsupported event field or invalid update flag.' });
    }
    if (registrationRules !== undefined && (!registrationRules || typeof registrationRules !== 'object' || Array.isArray(registrationRules) || Object.keys(registrationRules).some(field => !registrationFields.includes(field)))) {
        return res.status(400).json({ success: false, message: 'Provide valid registration rules.' });
    }

    const update = async (session) => {
        const event = await Event.findOne({ eventId }, null, { session });
        if (!event) return null;
        event.set(updates);
        for (const [field, value] of Object.entries(registrationRules || {})) {
            event.set(`registrationRules.${field}`, value);
        }
        if (updatePendingPaymentAmounts && !event.isPaid) {
            const error = new Error('Pending payment amounts can only be updated for a paid event.');
            error.status = 400;
            throw error;
        }
        await event.save({ session });

        let updatedPendingBookings = 0;
        if (updatePendingPaymentAmounts) {
            const paymentAmount = Math.round((event.discountedPrice + (event.processingFee || 0)) * 100);
            const result = await Booking.updateMany({
                eventId,
                paymentRequired: true,
                status: BOOKING_STATUS.AWAITING_PAYMENT
            }, { $set: { paymentAmount } }, { session, runValidators: true });
            updatedPendingBookings = result.modifiedCount;
        }
        return { event, updatedPendingBookings };
    };

    try {
        const result = updatePendingPaymentAmounts ? await mongoose.connection.transaction(update) : await update();
        if (!result) return res.status(404).json({ success: false, message: 'Event not found.' });
        return res.status(200).json({ success: true, message: 'Event updated successfully.', data: result.event, updatedPendingBookings: result.updatedPendingBookings });
    } catch (error) {
        const status = error.name === 'ValidationError' || error.name === 'CastError' ? 400 : error.name === 'VersionError' ? 409 : error.status || 500;
        return res.status(status).json({ success: false, message: error.message || 'Could not update event.' });
    }
};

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
