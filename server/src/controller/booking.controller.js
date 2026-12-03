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

        const parsedDob = parseDateOnly(dob);
        if (!parsedDob) {
            return res.status(400).json({ success: false, message: 'Date of birth must be a valid date in YYYY-MM-DD format and cannot be in the future.' });
        }

        const event = await Event.findOne({ eventId: eventId.trim() }).lean();
        if (!event) {
            return res.status(404).json({ success: false, message: 'Event not found.' });
        }

        const booking = await Booking.create({
            eventId: event.eventId,
            eventTitle: event.title,
            eventDate: event.date,
            name,
            email,
            contact,
            dob: parsedDob,
            region,
            occupation,
            instagramFollow: instagramFollow ?? req.body?.['You follow us on Instagram?'],
            utm_source,
            utm_medium,
            utm_campaign,
            utm_term,
            utm_content,
            status: BOOKING_STATUS.PENDING_PAYMENT
        });

        return res.status(201).json({
            success: true,
            message: 'Booking details saved. Create a payment order to continue.',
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

export const getBookingStatus = async (req, res) => {
    try {
        const booking = await Booking.findOne({ bookingId: req.params.bookingId })
            .select('bookingId eventId eventTitle eventDate status payment.status payment.orderId payment.paymentId')
            .lean();

        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found.' });
        }

        return res.status(200).json({
            success: true,
            data: {
                bookingId: booking.bookingId,
                eventId: booking.eventId,
                eventTitle: booking.eventTitle,
                eventDate: booking.eventDate,
                status: booking.status,
                payment: {
                    status: booking.payment?.status,
                    orderId: booking.payment?.orderId,
                    paymentId: booking.payment?.paymentId
                }
            }
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message || 'Could not retrieve booking.' });
    }
};
