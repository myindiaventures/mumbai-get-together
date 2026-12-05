
import Booking from '../model/booking.model.js';
import { sendBulkMail } from '../service/email.service.js';

export const sendEventUpdate = async (req, res) => {
    try {
        const { text, subject } = req.body;

        if (!text || !subject) {
            return res.status(400).json({
                success: false,
                message: "Subject and text are required."
            });
        }

        const users = await Booking.aggregate([
            {
                $match: {
                    status: {
                        $in: ["paid", "confirmed"]
                    },
                    email: {
                        $nin: ["", null]
                    }
                }
            },
            {
                $group: {
                    _id: "$email",
                    user: {
                        $first: "$$ROOT"
                    }
                }
            },
            {
                $replaceRoot: {
                    newRoot: "$user"
                }
            },
            {
                $project: {
                    _id: 0,
                    bookingId: 1,
                    name: 1,
                    contact: 1,
                    email: 1
                }
            }
        ]);

        if (!users.length) {
            return res.status(404).json({
                success: false,
                message: "No eligible users found."
            });
        }

        const results = await sendBulkMail(
            users,
            subject,
            text
        );

        const successful = results.filter(
            result => result.status === "fulfilled"
        );

        const failed = results.filter(
            result => result.status === "rejected"
        );

        return res.status(200).json({
            success: true,
            message: "Event update email process completed.",
            data: {
                total: users.length,
                sent: successful.length,
                failed: failed.length,
                failedEmails: failed.map((result, index) => ({
                    reason: result.reason?.message
                }))
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error."
        });
    }
};
