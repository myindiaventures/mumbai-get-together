import nodemailer from 'nodemailer';
import dotenv from 'dotenv/config'

const SMTP_PORT = Number(process.env.SMTP_PORT);
const SMTP_HOST = String(process.env.SMTP_HOST);
const SMTP_USER = String(process.env.SMTP_USER);
const SMTP_PASS = String(process.env.SMTP_PASS);
const MAIL_FROM = String(process.env.MAIL_FROM);

if (
    !SMTP_HOST ||
    ![465, 587].includes(SMTP_PORT) ||
    !SMTP_USER ||
    !SMTP_PASS ||
    !MAIL_FROM
)   {
    throw new Error(`Invalid or missing smtp configuration.`)
}

const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    auth: {
        user: SMTP_USER,
        pass: SMTP_PASS
    },

    pool: true,
    maxConnections: 3,
    maxMessages: 100,
})

export const sendMail = async ({ to, subject="", text="", html }) => {
    const result = await transporter.sendMail({
        from: MAIL_FROM,
        to,
        subject,
        text,
        ...(html ? { html } : {})
    })

    return ({
        messageId: result.messageId,
        accepted: result.accepted,
        rejected: result.rejected
    })
}

export const sendBulkMail = async (users, subject, text) => {
    const results = await Promise.allSettled(
        users.map((user) =>
            sendMail({
                to: user.email,
                subject,
                text: text
                    .replaceAll("{{name}}", user.name || "")
                    .replaceAll("{{bookingId}}", user.bookingId || "")
            })
        )
    );

    return results;
};