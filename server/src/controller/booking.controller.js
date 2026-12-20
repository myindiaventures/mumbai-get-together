import Booking from '../model/booking.model.js';
import Event from '../model/event.model.js';
import { BOOKING_STATUS } from '../constant/constant.js';
import { createHmac, timingSafeEqual } from 'node:crypto';

const paymentContact = (payment) => String(payment.contact || '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
const paymentEmail = (payment) => String(payment.email || '').trim().toLowerCase();

const isCapturedPayment = (payment) => Boolean(
    payment && /^pay_[A-Za-z0-9]+$/.test(payment.id) && payment.status === 'captured' &&
    payment.currency === 'INR' && Number.isInteger(payment.amount) && payment.amount > 0 &&
    payment.amount_refunded === 0 && Number.isInteger(payment.created_at)
);

const matchesBooking = (payment, booking) => isCapturedPayment(payment) &&
    payment.amount === booking.paymentAmount && paymentEmail(payment) === booking.email &&
    paymentContact(payment) === booking.contact &&
    payment.created_at >= Math.floor(new Date(booking.createdAt).getTime() / 1000);

// Both the redirect and webhook use the same atomic update and unique payment reference.
const recordCapturedPayment = (bookingId, paymentId) => Booking.findOneAndUpdate(
    { bookingId, status: BOOKING_STATUS.AWAITING_PAYMENT },
    { $set: { status: BOOKING_STATUS.PAID, razorpayPaymentId: paymentId } },
    { new: true, runValidators: true }
).lean();

export const handleRazorpayWebhook = async (req, res) => {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) return res.status(503).json({ success: false, message: 'Webhook is not configured.' });

    const signature = req.get('X-Razorpay-Signature');
    if (!Buffer.isBuffer(req.body) || typeof signature !== 'string' || !/^[a-f0-9]{64}$/i.test(signature)) {
        return res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
    }
    const expected = createHmac('sha256', secret).update(req.body).digest();
    if (!timingSafeEqual(expected, Buffer.from(signature, 'hex'))) {
        return res.status(401).json({ success: false, message: 'Invalid webhook signature.' });
    }

    try {
        const notification = JSON.parse(req.body.toString('utf8'));
        if (notification.event !== 'payment.captured') return res.sendStatus(200);

        const payment = notification.payload?.payment?.entity;
        if (!isCapturedPayment(payment) || !paymentEmail(payment) || !paymentContact(payment)) return res.sendStatus(200);
        if (await Booking.exists({ razorpayPaymentId: payment.id })) return res.sendStatus(200);

        // A shared Payment Button does not include a booking-specific order ID.
        // Only automatically reconcile an unambiguous pending booking.
        const candidates = await Booking.find({
            paymentRequired: true,
            status: BOOKING_STATUS.AWAITING_PAYMENT,
            paymentAmount: payment.amount,
            email: paymentEmail(payment),
            contact: paymentContact(payment),
            createdAt: { $lt: new Date((payment.created_at + 1) * 1000) }
        }).limit(2).lean();

        if (candidates.length === 1 && matchesBooking(payment, candidates[0])) {
            await recordCapturedPayment(candidates[0].bookingId, payment.id);
        }
        return res.sendStatus(200);
    } catch (error) {
        if (error.code === 11000) return res.sendStatus(200);
        if (error instanceof SyntaxError) return res.status(400).json({ success: false, message: 'Invalid webhook payload.' });
        console.error('Razorpay webhook processing failed:', error?.message);
        return res.status(500).json({ success: false, message: 'Could not process payment notification.' });
    }
};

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
            gender,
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
        if (event.isPaid && !event.razorpayPaymentButtonId) {
            return res.status(503).json({ success: false, message: 'Payment is currently unavailable. Please contact support.' });
        }

        const { minAge, maxAge, requireGender } = event.registrationRules || {};
        const fields = {};
        const parsedDob = dob ? parseDateOnly(dob) : undefined;
        let age;
        if (dob && !parsedDob) fields.dob = 'Enter a valid date of birth in YYYY-MM-DD format that is not in the future.';
        if (minAge != null || maxAge != null) {
            if (!parsedDob) {
                fields.dob ||= 'Date of birth is required.';
            } else {
                const eventDay = new Intl.DateTimeFormat('en-CA', {
                    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
                }).format(new Date(event.date));
                const birthDay = parsedDob.toISOString().slice(0, 10);
                age = Number(eventDay.slice(0, 4)) - parsedDob.getUTCFullYear();
                if (eventDay.slice(5) < birthDay.slice(5)) age -= 1;
                if (age < (minAge ?? 0) || age > (maxAge ?? Infinity)) {
                    fields.dob = `You must be ${minAge ?? 0}${maxAge == null ? ' or older' : `–${maxAge} years old`} on the event date.`;
                }
            }
        }
        if (requireGender && !['Male', 'Female', 'Other'].includes(gender)) fields.gender = 'Select Male, Female, or Other.';
        if (Object.keys(fields).length) return res.status(400).json({ success: false, message: 'Check your registration details.', fields });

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

        const amountInRupees = event.discountedPrice + (event.isPaid ? event.processingFee || 0 : 0);
        const booking = await Booking.create({
            eventId: event.eventId,
            eventTitle: event.title,
            eventDate: event.date,
            name,
            email: normalizedEmail,
            contact: normalizedContact,
            age,
            gender,
            dob: parsedDob,
            region,
            occupation,
            instagramFollow: instagramFollow ?? req.body?.['You follow us on Instagram?'],
            utm_source,
            utm_medium,
            utm_campaign,
            utm_term,
            utm_content,
            paymentRequired: Boolean(event.isPaid),
            paymentAmount: event.isPaid ? Math.round(amountInRupees * 100) : undefined,
            status: event.isPaid ? BOOKING_STATUS.AWAITING_PAYMENT : BOOKING_STATUS.CONFIRMED
        });

        return res.status(201).json({
            success: true,
            message: event.isPaid ? 'Booking saved. Payment is required.' : 'Booking confirmed.',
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
                    amountInRupees,
                    razorpayPaymentButtonId: event.razorpayPaymentButtonId,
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

        const existing = await Booking.findOne({ bookingId }).lean();
        if (!existing) return res.status(404).json({ success: false, message: 'Booking not found.' });
        if (existing.status === BOOKING_STATUS.PAID) return res.json({ success: true, data: { bookingId, status: existing.status } });
        let paymentId;
        if (existing.paymentRequired) {
            paymentId = req.body?.razorpayPaymentId;
            if (typeof paymentId !== 'string' || !/^pay_[A-Za-z0-9]+$/.test(paymentId)) return res.status(400).json({ success: false, message: 'Enter the Razorpay payment ID from your payment receipt.' });
            const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
            if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) return res.status(503).json({ success: false, message: 'Payment verification is temporarily unavailable.' });
            const response = await fetch(`https://api.razorpay.com/v1/payments/${paymentId}`, {
                headers: { Authorization: `Basic ${Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64')}` },
                signal: AbortSignal.timeout(10000)
            });
            if (!response.ok) return res.status(502).json({ success: false, message: 'Could not retrieve the Razorpay payment. Check your payment ID and try again.' });
            const payment = await response.json();
            if (payment.id !== paymentId || !matchesBooking(payment, existing)) {
                return res.status(400).json({ success: false, message: 'The payment must be captured for the booking amount using your registered email and mobile number.' });
            }
        }
        const booking = paymentId ? await recordCapturedPayment(bookingId, paymentId) : await Booking.findOneAndUpdate(
            { bookingId, status: existing.status },
            { $set: { status: BOOKING_STATUS.PAID, ...(paymentId ? { razorpayPaymentId: paymentId } : {}) } },
            { new: true, runValidators: true }
        ).lean();

        if (!booking) {
            const latest = await Booking.findOne({ bookingId }).lean();
            if (latest?.status === BOOKING_STATUS.PAID && (!paymentId || latest.razorpayPaymentId === paymentId)) return res.json({ success: true, data: { bookingId, status: latest.status } });
            return res.status(409).json({ success: false, message: 'Booking status changed. Please reload your booking.' });
        }

        return res.status(200).json({
            success: true,
            message: 'Payment success recorded and booking confirmed.',
            data: { bookingId: booking.bookingId, status: booking.status }
        });
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({ success: false, message: 'This Razorpay payment has already been used for a booking.' });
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
