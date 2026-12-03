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
            min: [0, "Event discount price cannot be negative."]
        },
        razorpayPaymentButtonId: {
            type: String,
            required: [true, "Razorpay Payment Button ID is required."],
            trim: true,
            match: [/^pl_[A-Za-z0-9]+$/, "Enter a valid Razorpay Payment Button ID."]
        }
    },
    {
        timestamps: true
    }
)

const Event = mongoose.model('Event', eventSchema);
export default Event;
