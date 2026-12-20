import mongoose from 'mongoose';
import { v7 as uuidv7 } from "uuid";

const eventSchema = new mongoose.Schema(
    {
        eventId: {
            type: String,
            default: () => uuidv7(),
            trim: true
        },

        title: {
            type: String,
            required: [true, "Event title is required."],
            trim: true
        },
        description: {
            type: String,
            required: [true, "Event description is required."],
            trim: true
        },
        date: {
            type: Date,
            required: [true, "Event date is required"]
        },
        time: {
            type: String,
            required: [true, "Event time is required"],
            trim: true
        },
        venue: {
            type: String,
            required: [true, "Event venue is required"],
            trim: true
        },
        location: {
            type: String,
            trim: true,
            default: ''
        },
        sellingPrice: {
            type: Number,
            required: [true, "Event selling price is required"],
            min: [0, "Event selling price cannot be negative"]
        },
        discountedPrice: {
            type: Number,
            default: 19,
            required: [true, "Event discounted price is required."],
            min: [0, "Event discount price cannot be negative."],
            validate: { validator(value) { return !this.isPaid || value > 0; }, message: 'Paid events must have a positive price.' }
        },
        processingFee: { type: Number, default: 0, min: 0 },
        razorpayPaymentButtonId: {
            type: String,
            required: function () { return this.isPaid; },
            trim: true,
            validate: { validator(value) { return !this.isPaid || /^pl_[A-Za-z0-9]+$/.test(value); }, message: 'Enter a valid Razorpay Payment Button ID.' }
        },
        isPaid: { type: Boolean, default: false },
        registrationRules: {
            minAge: { type: Number, min: 0, validate: Number.isInteger },
            maxAge: { type: Number, min: 0, validate: {
                validator(value) { return Number.isInteger(value) && (this.registrationRules.minAge == null || value >= this.registrationRules.minAge); },
                message: 'Maximum age must be an integer greater than or equal to minimum age.'
            } },
            requireGender: { type: Boolean, default: false }
        },
        rules: { type: [String], default: [] }
    },
    {
        timestamps: true,
        optimisticConcurrency: true
    }
)

const Event = mongoose.model('Event', eventSchema);
export default Event;
