import Booking from '../model/booking.model.js';
import Event from '../model/event.model.js';
import { BOOKING_STATUS } from '../constant/constant.js';

const parseDateOnly = (value) => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;

    const todayParts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    const today = Object.fromEntries(todayParts.map(({ type, value: part }) => [type, part]));
    const indiaToday = `${today.year}-${today.month}-${today.day}`;
    return value <= indiaToday ? date : null;
};

const validationMessage = (error) => {
    if (error.name === 'ValidationError') {
        return Object.values(error.errors).map((item) => item.message).join(' ');
    }
    return error.message || 'Internal server error.';
};

export const createBooking = async (req, res) => {
    try {
        const {
            eventId,
            name,
            email,
            contact,
            dob,
            region,
            occupation,
            instagramFollow,
            utm_source,
            utm_medium,
            utm_campaign,
            utm_term,
            utm_content
        } = req.body || {};

        if (typeof eventId !== 'string' || !eventId.trim()) {
            return res.status(400).json({ success: false, message: 'Event is required.' });
        }

        const event = await Event.findOne({ eventId: eventId.trim() }).lean();
        if (!event) {
            return res.status(404).json({ success: false, message: 'Event not found.' });
        }

        const normalizedEmail = String(email || '').trim().toLowerCase();
        const normalizedContact = String(contact || '').trim();
        const existingBookings = await Booking.find({
            eventId: event.eventId,
            $or: [{ email: normalizedEmail }, { contact: normalizedContact }]
        }).select('email contact').lean();
        const duplicateFields = {};
        if (existingBookings.some((booking) => booking.email === normalizedEmail)) {
            duplicateFields.email = 'You are already registered with this email for this event.';
        }
        if (existingBookings.some((booking) => booking.contact === normalizedContact)) {
            duplicateFields.contact = 'You are already registered with this phone number for this event.';
        }
        if (Object.keys(duplicateFields).length) {
            return res.status(409).json({
                success: false,
                message: 'You are already registered for this event.',
                fields: duplicateFields
            });
        }

        const parsedDob = dob ? parseDateOnly(dob) : undefined;
        if (dob && !parsedDob) {
            return res.status(400).json({ success: false, message: 'Date of birth must be a valid date in YYYY-MM-DD format and cannot be in the future.' });
        }

        const booking = await Booking.create({
            eventId: event.eventId,
            eventTitle: event.title,
            eventDate: event.date,
            name,
            email: normalizedEmail,
            contact: normalizedContact,
            dob: parsedDob,
            region,
            occupation,
            instagramFollow: instagramFollow ?? req.body?.['You follow us on Instagram?'],
            utm_source,
            utm_medium,
            utm_campaign,
            utm_term,
            utm_content,
            status: BOOKING_STATUS.CONFIRMED
        });

        return res.status(201).json({
            success: true,
            message: 'Booking confirmed.',
            data: {
                bookingId: booking.bookingId,
                status: booking.status,
                event: {
                    eventId: event.eventId,
                    title: event.title,
                    date: event.date,
                    time: event.time,
                    venue: event.venue,
                    location: event.location || event.venue,
                    amountInRupees: event.discountedPrice,
                    currency: 'INR'
                }
            }
        });
    } catch (error) {
        const duplicate = error.code === 11000;
        return res.status(duplicate ? 409 : error.name === 'ValidationError' ? 400 : 500).json({
            success: false,
            message: duplicate ? 'A record with this booking or payment reference already exists.' : validationMessage(error)
        });
    }
};

export const confirmBookingPayment = async (req, res) => {
    try {
        const bookingId = String(req.params.bookingId || '').trim();
        if (!bookingId) {
            return res.status(400).json({ success: false, message: 'Booking ID is required.' });
        }

        const booking = await Booking.findOneAndUpdate(
            { bookingId },
            { $set: { status: BOOKING_STATUS.PAID } },
            { new: true, runValidators: true }
        ).lean();

        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found.' });
        }

        return res.status(200).json({
            success: true,
            message: 'Payment success recorded and booking confirmed.',
            data: { bookingId: booking.bookingId, status: booking.status }
        });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not confirm booking payment.' });
    }
};

export const getAllBookings = async (req, res) => {
    try {
        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 25));
        const filter = {};

        if (typeof req.query.eventId === 'string' && req.query.eventId.trim()) {
            filter.eventId = req.query.eventId.trim();
        }
        if (typeof req.query.status === 'string' && req.query.status.trim()) {
            filter.status = req.query.status.trim();
        }

        const [bookings, total] = await Promise.all([
            Booking.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            Booking.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            data: bookings,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) }
        });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not retrieve bookings.' });
    }
};

export const getBookingById = async (req, res) => {
    try {
        const bookingId = String(req.params.bookingId || '').trim();
        if (!bookingId) {
            return res.status(400).json({ success: false, message: 'Booking ID is required.' });
        }

        const booking = await Booking.findOne({ bookingId }).lean();
        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found.' });
        }

        return res.status(200).json({ success: true, data: booking });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not retrieve booking.' });
    }
};

export const deleteBookingById = async (req, res) => {
    try {
        const bookingId = String(req.params.bookingId || '').trim();
        if (!bookingId) {
            return res.status(400).json({ success: false, message: 'Booking ID is required.' });
        }

        const result = await Booking.deleteOne({ bookingId });
        if (result.deletedCount === 0) {
            return res.status(404).json({ success: false, message: 'Booking not found.' });
        }

        return res.status(200).json({
            success: true,
            message: 'Booking deleted successfully.',
            data: { bookingId, deletedCount: result.deletedCount }
        });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not delete booking.' });
    }
};

export const deleteAllBookings = async (req, res) => {
    try {
        const result = await Booking.deleteMany({});
        return res.status(200).json({
            success: true,
            message: 'Bookings deleted successfully.',
            data: { deletedCount: result.deletedCount }
        });
    } catch {
        return res.status(500).json({ success: false, message: 'Could not delete bookings.' });
    }
};

export const getFilteredBookings = async (req, res) => {
    try {
        const result = await Booking.aggregate([
            {
                $match: {
                status: {
                    $in: ["paid", "confirmed"]
                }
                }
            },
            {
                $group: {
                _id: "$email",
                docs: {
                    $push: "$$ROOT"
                },
                count: {
                    $sum: 1
                }
                }
            },
            {
                $match: {
                count: 1
                }
            },
            {
                $replaceRoot: {
                newRoot: {
                    $arrayElemAt: ["$docs", 0]
                }
                }
            }
        ]);

        res.status(200).json({
            success: true,
            documents: result.length,
            data: result
        })

    } catch (error) {
        res.status(error.code || 500).json({
            success: false,
            message: `Error fetching final bookings`
        })
    }
}
