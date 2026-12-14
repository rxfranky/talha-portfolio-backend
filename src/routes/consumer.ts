import express from 'express'
import { sendEmail, wakeServer } from '../controllers/consumer.js'
import { validationResult, body } from 'express-validator'
import type { Request, Response, NextFunction } from "express";

const router = express.Router()


router.get('/wakeServer', wakeServer)

router.post(
    '/postContactForm',
    [
        body('name').notEmpty().bail().withMessage('Please Enter name!').isString().bail().withMessage('Name should be Text!').matches(/^[a-zA-Z]+(?: [a-zA-Z]+)*$/).bail().withMessage('Name can only contain letters (a-z)!').isLength({ min: 3, max: 18 }).withMessage('Name must be between 3 to 30 chars!'),

        body('email').isEmail().withMessage('Please Enter valid Email add!'),

        body('location').notEmpty().bail().withMessage('Please Enter location!').isString().bail().withMessage('Location must be Text!').isLength({ min: 3, max: 30 }).withMessage('Location must be between 3 to 30 chars!'),

        body('message').notEmpty().bail().withMessage('Please writer some message!').isString().bail().withMessage('Message must be Text!').isLength({ max: 250, min: 3 }).withMessage('Message must be between 3 to 250 chars!')
    ],
    (req: Request, res: Response, next: NextFunction) => {
        const valiErrors = validationResult(req)

        return valiErrors.isEmpty() ? next() : res.status(400).json({ valiErrors: true, errors: valiErrors.array() })
    },
    sendEmail
)

export default router;