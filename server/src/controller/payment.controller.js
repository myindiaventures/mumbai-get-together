import { createHmac, timingSafeEqual } from 'node:crypto';
import Booking from '../model/booking.model.js';
import Event from '../model/event.model.js';
import razorpay from '../config/razorpay.config.js';
import { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET } from '../constant/payment.constant.js';
import { BOOKING_STATUS, PAYMENT_STATUS } from '../constant/constant.js';

const signaturesMatch = (expected, supplied) => {
    if (typeof supplied !== 'string' || !/^[a-f\d]{64}$/i.test(supplied)) return false;
    const expectedBytes = Buffer.from(expected, 'hex');
    const suppliedBytes = Buffer.from(supplied, 'hex');
    return expectedBytes.length === suppliedBytes.length && timingSafeEqual(expectedBytes, suppliedBytes);
};

const paymentSignature = (orderId, paymentId) => createHmac('sha256', RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

const providerError = (error) => {
    console.error('Razorpay request failed:', error?.message || error);
    return { success: false, message: 'Payment provider is unavailable. Please try again.' };
};

export const createOrder = async (req, res) => {
    try {
        const isProductionDeployment = process.env.NODE_ENV === 'production' &&
            (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production');
        if (RAZORPAY_KEY_ID.startsWith('rzp_live_') && !isProductionDeployment) {
            return res.status(503).json({
                success: false,
                message: 'Live Razorpay payments are disabled outside production. Use test API keys for development and preview deployments.'
            });
        }

        const { bookingId } = req.body || {};
        if (typeof bookingId !== 'string' || !bookingId.trim()) {
            return res.status(400).json({ success: false, message: 'bookingId is required.' });
        }

        const booking = await Booking.findOne({ bookingId: bookingId.trim() });
        if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });
        if (booking.status === BOOKING_STATUS.CONFIRMED || booking.payment.status === PAYMENT_STATUS.CAPTURED) {
            return res.status(409).json({ success: false, message: 'This booking has already been paid.' });
        }

        if (booking.payment.orderId) {
            const existingOrder = await razorpay.orders.fetch(booking.payment.orderId);
            return res.status(200).json({
                success: true,
                keyId: RAZORPAY_KEY_ID,
                bookingId: booking.bookingId,
                order: {
                    id: existingOrder.id,
                    amount: existingOrder.amount,
                    currency: existingOrder.currency
                }
            });
        }

        const event = await Event.findOne({ eventId: booking.eventId }).lean();
        if (!event) return res.status(404).json({ success: false, message: 'The event for this booking no longer exists.' });

        const amountRupees = Number(event.discountedPrice);
        const amountPaise = Math.round(amountRupees * 100);
        if (!Number.isFinite(amountRupees) || !Number.isSafeInteger(amountPaise) || amountPaise < 100) {
            return res.status(400).json({ success: false, message: 'Event price must be at least ₹1.00.' });
        }

        const lock = await Booking.findOneAndUpdate(
            { bookingId: booking.bookingId, status: BOOKING_STATUS.PENDING_PAYMENT, 'payment.orderId': { $exists: false }, 'payment.status': { $ne: PAYMENT_STATUS.CREATING } },
            { $set: { 'payment.status': PAYMENT_STATUS.CREATING } },
            { new: true }
        );
        if (!lock) return res.status(409).json({ success: false, message: 'A payment order is already being prepared. Please retry shortly.' });

        let order;
        try {
            order = await razorpay.orders.create({
                amount: amountPaise,
                currency: 'INR',
                receipt: `mgt_${booking.bookingId}`,
                notes: { bookingId: booking.bookingId, eventId: booking.eventId }
            });
        } catch (error) {
            await Booking.updateOne(
                { bookingId: booking.bookingId, 'payment.status': PAYMENT_STATUS.CREATING },
                { $set: { 'payment.status': PAYMENT_STATUS.PENDING } }
            );
            return res.status(502).json(providerError(error));
        }

        await Booking.updateOne(
            { bookingId: booking.bookingId, 'payment.status': PAYMENT_STATUS.CREATING },
            {
                $set: {
                    'payment.orderId': order.id,
                    'payment.amountPaise': amountPaise,
                    'payment.currency': 'INR',
                    'payment.status': PAYMENT_STATUS.PENDING
                }
            }
        );

        return res.status(201).json({
            success: true,
            keyId: RAZORPAY_KEY_ID,
            bookingId: booking.bookingId,
            order: { id: order.id, amount: order.amount, currency: order.currency }
        });
    } catch (error) {
        if (error.statusCode && error.statusCode < 500) {
            return res.status(error.statusCode).json({ success: false, message: error.error?.description || 'Could not create payment order.' });
        }
        return res.status(500).json(providerError(error));
    }
};

export const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body || {};
        if (![orderId, paymentId, signature].every((value) => typeof value === 'string' && value.trim())) {
            return res.status(400).json({ success: false, message: 'razorpay_order_id, razorpay_payment_id and razorpay_signature are required.' });
        }

        const booking = await Booking.findOne({ 'payment.orderId': orderId.trim() });
        if (!booking) return res.status(404).json({ success: false, message: 'No booking is associated with this payment order.' });
        if (!signaturesMatch(paymentSignature(booking.payment.orderId, paymentId.trim()), signature.trim())) {
            return res.status(400).json({ success: false, message: 'Payment signature is invalid.' });
        }

        if (booking.status !== BOOKING_STATUS.CONFIRMED) {
            const payment = await razorpay.payments.fetch(paymentId.trim());
            if (payment.order_id !== booking.payment.orderId ||
                payment.amount !== booking.payment.amountPaise ||
                payment.currency !== booking.payment.currency) {
                return res.status(400).json({ success: false, message: 'Payment details do not match this booking.' });
            }
            if (payment.status !== 'captured' || payment.captured !== true) {
                return res.status(202).json({
                    success: false,
                    status: 'payment_pending',
                    message: 'Payment has not been captured yet. Check the booking status again shortly.'
                });
            }

            await Booking.updateOne(
                { bookingId: booking.bookingId, 'payment.orderId': booking.payment.orderId, status: BOOKING_STATUS.PENDING_PAYMENT },
                {
                    $set: {
                        status: BOOKING_STATUS.CONFIRMED,
                        'payment.paymentId': payment.id,
                        'payment.status': PAYMENT_STATUS.CAPTURED,
                        'payment.verifiedAt': new Date()
                    }
                }
            );
        }

        return res.status(200).json({
            success: true,
            message: 'Payment verified and booking confirmed.',
            data: { bookingId: booking.bookingId, status: BOOKING_STATUS.CONFIRMED, paymentId }
        });
    } catch (error) {
        if (error.statusCode && error.statusCode < 500) {
            return res.status(error.statusCode).json({ success: false, message: error.error?.description || 'Could not verify payment.' });
        }
        return res.status(502).json(providerError(error));
    }
};

export const handleRazorpayWebhook = async (req, res) => {
    if (!RAZORPAY_WEBHOOK_SECRET) {
        return res.status(503).json({ success: false, message: 'Razorpay webhook secret is not configured.' });
    }

    const suppliedSignature = req.get('x-razorpay-signature');
    if (!Buffer.isBuffer(req.body) || !suppliedSignature || !/^[a-f\d]{64}$/i.test(suppliedSignature)) {
        return res.status(400).json({ success: false, message: 'Invalid webhook request.' });
    }

    const expectedSignature = createHmac('sha256', RAZORPAY_WEBHOOK_SECRET).update(req.body).digest('hex');
    if (!signaturesMatch(expectedSignature, suppliedSignature)) {
        return res.status(400).json({ success: false, message: 'Webhook signature is invalid.' });
    }

    try {
        const event = JSON.parse(req.body.toString('utf8'));
        if (!['payment.captured', 'payment.failed'].includes(event.event)) {
            return res.status(200).json({ success: true, message: 'Webhook event ignored.' });
        }

        const payment = event.payload?.payment?.entity;
        if (!payment?.order_id || !payment?.id) {
            return res.status(400).json({ success: false, message: 'Webhook payment details are missing.' });
        }

        const booking = await Booking.findOne({ 'payment.orderId': payment.order_id });
        if (!booking) return res.status(200).json({ success: true, message: 'No matching booking; event acknowledged.' });

        const isCaptured = event.event === 'payment.captured';
        const amountMatches = payment.amount === booking.payment.amountPaise && payment.currency === booking.payment.currency;
        if (!amountMatches) {
            console.error(`Razorpay webhook amount mismatch for order ${payment.order_id}`);
            return res.status(200).json({ success: true, message: 'Mismatched payment event acknowledged for review.' });
        }

        const update = isCaptured
            ? {
                status: BOOKING_STATUS.CONFIRMED,
                'payment.paymentId': payment.id,
                'payment.status': PAYMENT_STATUS.CAPTURED,
                'payment.verifiedAt': new Date()
            }
            : {
                'payment.paymentId': payment.id,
                'payment.status': PAYMENT_STATUS.FAILED
            };

        await Booking.updateOne(
            {
                'payment.orderId': payment.order_id,
                'payment.status': { $ne: PAYMENT_STATUS.CAPTURED }
            },
            { $set: update }
        );

        return res.status(200).json({ success: true, message: 'Webhook processed.' });
    } catch (error) {
        console.error('Razorpay webhook processing failed:', error?.message || error);
        return res.status(400).json({ success: false, message: 'Could not process webhook payload.' });
    }
};
