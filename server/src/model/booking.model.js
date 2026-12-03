import mongoose from 'mongoose';
import { v7 as uuidv7 } from 'uuid';
import { BOOKING_STATUS, OCCUPATION, PAYMENT_STATUS } from '../constant/constant.js';

const hasVowel = (word) => {
    const latinBaseLetters = word.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return /[aeiou]/i.test(latinBaseLetters) || /[\u0904-\u0914\u093a-\u094c\u0960-\u0961]/u.test(word);
};

const isPlausibleName = (value) => {
    if (typeof value !== 'string' || value.trim().length < 3) return false;
    const normalized = value.trim();
    const words = normalized.split(/[\s'-]+/);
    return /^[\p{L}\p{M}]+(?:[ '-][\p{L}\p{M}]+)*$/u.test(normalized) &&
        words.every((word) => word.length > 0 && hasVowel(word)) &&
        !/(.)\1{3,}/iu.test(normalized);
};

const isValidIndianMobile = (value) => {
    if (!/^[6-9]\d{9}$/.test(value) || /(\d)\1{4,}/.test(value) || /^(\d{2,5})\1+$/.test(value)) return false;
    const ascending = value.split('').every((digit, index) => index === 0 || digit === String((Number(value[0]) + index) % 10));
    const descending = value.split('').every((digit, index) => index === 0 || digit === String((Number(value[0]) - index + 10) % 10));
    return !ascending && !descending;
};

const isNotFutureDateOfBirth = (value) => {
    if (!(value instanceof Date) || Number.isNaN(value.getTime())) return false;
    const todayParts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    const today = Object.fromEntries(todayParts.map(({ type, value: part }) => [type, part]));
    return value.toISOString().slice(0, 10) <= `${today.year}-${today.month}-${today.day}`;
};

const paymentSchema = new mongoose.Schema({
    orderId: { type: String, trim: true },
    paymentId: { type: String, trim: true },
    amountPaise: { type: Number, min: 100 },
    currency: { type: String, enum: ['INR'], default: 'INR' },
    status: {
        type: String,
        enum: Object.values(PAYMENT_STATUS),
        default: PAYMENT_STATUS.PENDING
    },
    verifiedAt: { type: Date }
}, { _id: false });

const bookingSchema = new mongoose.Schema({
    bookingId: {
        type: String,
        default: () => uuidv7(),
        trim: true,
        unique: true,
        index: true
    },
    eventId: { type: String, required: [true, 'Event is required.'], trim: true, index: true },
    eventTitle: { type: String, required: true, trim: true },
    eventDate: { type: Date, required: true },
    name: {
        type: String,
        required: [true, 'Name is required.'],
        trim: true,
        minlength: [3, 'Name must contain at least 3 characters.'],
        maxlength: [100, 'Name cannot exceed 100 characters.'],
        validate: { validator: isPlausibleName, message: 'Enter a real name with a vowel in each word.' }
    },
    email: {
        type: String,
        required: [true, 'Email is required.'],
        trim: true,
        lowercase: true,
        maxlength: [254, 'Email cannot exceed 254 characters.'],
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address.']
    },
    contact: {
        type: String,
        required: [true, 'Contact number is required.'],
        trim: true,
        validate: { validator: isValidIndianMobile, message: 'Enter a valid 10 digit Indian mobile number starting with 6, 7, 8 or 9.' }
    },
    dob: {
        type: Date,
        required: [true, 'Date of birth is required.'],
        validate: {
            validator: isNotFutureDateOfBirth,
            message: 'Date of birth cannot be in the future.'
        }
    },
    region: {
        type: String,
        required: [true, 'Region is required.'],
        trim: true,
        minlength: [2, 'Region must contain at least 2 characters.'],
        maxlength: [100, 'Region cannot exceed 100 characters.']
    },
    occupation: {
        type: String,
        required: [true, 'Please select your current occupation.'],
        enum: {
            values: Object.values(OCCUPATION),
            message: 'Occupation must be Working Professional, Student, or Both.'
        }
    },
    instagramFollow: {
        type: String,
        enum: ['Yes', 'No']
    },
    payment: {
        type: paymentSchema,
        default: () => ({})
    },
    status: {
        type: String,
        enum: Object.values(BOOKING_STATUS),
        default: BOOKING_STATUS.PENDING_PAYMENT,
        index: true
    },
    utm_source: { type: String, trim: true, maxlength: 200 },
    utm_medium: { type: String, trim: true, maxlength: 200 },
    utm_campaign: { type: String, trim: true, maxlength: 200 },
    utm_term: { type: String, trim: true, maxlength: 200 },
    utm_content: { type: String, trim: true, maxlength: 200 }
}, { timestamps: true });

bookingSchema.index({ 'payment.orderId': 1 }, { unique: true, sparse: true });
bookingSchema.index({ 'payment.paymentId': 1 }, { unique: true, sparse: true });

const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);

export default Booking;
