import type { Request, Response } from "express";
import { BrevoClient, Brevo, BrevoError } from '@getbrevo/brevo'
import 'dotenv/config'


const bervo = new BrevoClient({
    apiKey: process.env.BREVO_API_KEY!,
    timeoutInSeconds: 30,
    maxRetries: 2
})

export function wakeServer(req: Request, res: Response) {
    return res.status(200).json({ serverWakedUp: true })
}

export async function sendEmail(req: Request, res: Response) {
    const { name, email, location, message } = req.body

    try {
        await bervo.transactionalEmails.sendTransacEmail({
            sender: {
                email: process.env.BREVO_EMAIL_FROM,
                name
            },
            to: [{ email: process.env.BREVO_EMAIL_TO!, name: process.env.BREVO_NAME }],
            subject: 'Hello! Talha',
            htmlContent: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="
    margin: 0;
    padding: 40px 15px;
    background-color: #f1f5f9;
    font-family: Arial, Helvetica, sans-serif;
    color: #1e293b;
">
    <div style="
        max-width: 600px;
        margin: 0 auto;
        background-color: #ffffff;
        border-radius: 12px;
        overflow: hidden;
        border: 1px solid #e2e8f0;
    ">

        <!-- Header -->
        <div style="
            background-color: #0f172a;
            padding: 30px;
            color: #ffffff;
        ">
            <h1 style="
                margin: 0;
                font-size: 24px;
                font-weight: 700;
            ">
                New Message Received
            </h1>
            <p style="
                margin: 8px 0 0;
                color: #cbd5e1;
                font-size: 14px;
            ">
                You have received a new inquiry.
            </p>
        </div>

        <!-- Content -->
        <div style="padding: 30px;">

            <div style="
                background-color: #f8fafc;
                border: 1px solid #e2e8f0;
                border-radius: 8px;
                padding: 20px;
                margin-bottom: 25px;
            ">
                <p style="
                    margin: 0 0 15px;
                    font-size: 14px;
                    color: #64748b;
                ">
                    SENDER DETAILS
                </p>

                <p style="margin: 0 0 12px; font-size: 15px;">
                    <strong style="color: #0f172a;">Name:</strong>&nbsp;${name}
                </p>
                <p style="margin: 0 0 12px; font-size: 15px;">
                    <strong style="color: #0f172a;">Email:</strong>&nbsp;${email}
                </p>
                <p style="margin: 0; font-size: 15px;">
                    <strong style="color: #0f172a;">Location:</strong>&nbsp;${location}
                </p>
            </div>

            <h2 style="
                font-size: 17px;
                margin: 0 0 12px;
                color: #0f172a;
            ">
                Message
            </h2>

            <div style="
                padding: 18px;
                background-color: #f8fafc;
                border-left: 4px solid #3b82f6;
                border-radius: 4px;
                font-size: 15px;
                line-height: 1.7;
                color: #475569;
                white-space: pre-wrap;
                overflow-wrap: anywhere;
            ">${message}</div>

        </div>

        <!-- Footer -->
        <div style="
            padding: 20px 30px;
            background-color: #f8fafc;
            border-top: 1px solid #e2e8f0;
            text-align: center;
        ">
            <p style="
                margin: 0;
                font-size: 12px;
                color: #94a3b8;
            ">
                This email was automatically generated from your website.
            </p>
        </div>

    </div>
</body>
</html>
    `})
        return res.status(200).json({ emailSent: true })
    } catch (err: any) {
        if (err instanceof Brevo.UnauthorizedError) {
            console.error('Invalid API key');
            return res.status(500).json({ msg: 'Something went wrong while sending Email!' })
        } else if (err instanceof Brevo.TooManyRequestsError) {
            const retryAfter = err.rawResponse!.headers.get('retry-after');
            console.error(`Rate limited. Retry after ${retryAfter}s`);
            return res.status(500).json({ msg: `Retry after ${retryAfter}s` })
        } else if (err instanceof BrevoError) {
            console.error(`API error ${err.statusCode}:`, err.message);
            return res.status(500).json({ msg: 'Something went wrong while sending Email!' })
        }
    }
}