import express, { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/User';

const router = express.Router();

router.post('/register', async (req: Request, res: Response): Promise<void> => {
    const { name, email, password } = req.body;

    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            res.status(422).json({ message: 'User already exists.' });
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
        });

        await newUser.save();
        res.status(201).json({ message: 'User created!' });
    } catch (err) {
        res.status(500).json({ message: 'Creating user failed.' });
    }
});

router.post('/login', async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;

    try {
        const existingUser = await User.findOne({ email });
        if (!existingUser) {
            res.status(401).json({ message: 'Invalid credentials.' });
            return;
        }

        const isValidPassword = await bcrypt.compare(password, existingUser.password || '');
        if (!isValidPassword) {
            res.status(401).json({ message: 'Invalid credentials.' });
            return;
        }

        const token = jwt.sign(
            { userId: existingUser._id, email: existingUser.email },
            process.env.JWT_SECRET as string,
            { expiresIn: '1h' }
        );

        res.json({ token, userId: existingUser._id });
    } catch (err) {
        res.status(500).json({ message: 'Logging in failed.' });
    }
});



router.get('/profile', async (req: Request, res: Response): Promise<void> => {
    try {
        // @ts-ignore
        const userId = req.userData.userId;
        const user = await User.findById(userId).select('-password');
        if (!user) {
            res.status(404).json({ message: 'User not found.' });
            return;
        }
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: 'Fetching profile failed.' });
    }
});

router.put('/profile', async (req: Request, res: Response): Promise<void> => {
    try {
        // @ts-ignore
        const userId = req.userData.userId;
        const { name } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            res.status(404).json({ message: 'User not found.' });
            return;
        }

        user.name = name || user.name;
        await user.save();

        res.json({ message: 'Profile updated!', user: { name: user.name, email: user.email } });
    } catch (err) {

        res.status(500).json({ message: 'Updating profile failed.' });
    }
});

export default router;
