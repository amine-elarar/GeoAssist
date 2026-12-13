const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Roles = require('../constances/roles');

const Register = async (req, res) => {
    try {
        const { name, email, password, role = Roles.Client } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ success: false, message: 'Email already exists' });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, password: passwordHash, role });

        return res.status(201).json({
            success: true,
            message: 'User registered successfull',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ success: false, message: 'Email already exists' });
        }
        console.error(error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

const Login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email }).select('+password');

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: 'email or password invalid' });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_KEY,
            { expiresIn: '1d' }
        );

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                disponible: user.disponible,
                localisation: user.localisation,
                positionUpdatedAt: user.positionUpdatedAt
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

const get_profile = async (req, res) => {
    try {
        const find_user = await User.findById(req.user.id).select('-password');
        if (!find_user) {
            return res.status(404).json({ message: 'user not found' });
        }

        return res.status(200).json({ success: true, find_user });
    } catch (error) {
        return res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { Register, Login, get_profile };
