// server/controllers/AuthController.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models/Models');
const BlacklistedToken = require('../models/BlacklistedToken');

// Login controller
exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;
        
        console.log('Login attempt for username:', username);
        
        // Validate input
        if (!username || !password) {
            return res.status(400).json({ 
                message: 'Please provide both username and password' 
            });
        }
        
        // Find user by username
        const user = await User.findOne({ username });

        console.log('User found:', user ? user.username : 'No user');

        if (user) {
            console.log('Full user object:', JSON.stringify(user, null, 2));
            // console.log('User fields:', Object.keys(user));
            // console.log('User password hash:', user.password);
            // console.log('User isActive status:', user.isActive);
        }
        
        if (!user) {
            console.log('User not found:', username);
            return res.status(401).json({ 
                message: 'Username is not matching, please check and try again' 
            });
        } 

        // Check if user is active 
        // console.log('User is_active status:', user.isActive);
        
        if (!user.isActive) {
            return res.status(401).json({ 
                message: 'Account is deactivated. Please contact administrator.' 
            });
        }
        
        const isMatch = await bcrypt.compare(password, user.password);
        
        // console.log('Password match:', isMatch);
        // console.log('Provided password length:', password ? password.length : 0);
        // console.log('Stored hash length:', user.password ? user.password.length : 0);
        
        if (!isMatch) {
            console.log('Invalid password for user:', username);
            return res.status(401).json({ 
                message: 'Password is not matching' 
            });
        }
        
        // Update last login timestamp
        await User.update(user.id, { 
            lastLogin: new Date()
        });
        
        // Generate JWT token
        const token = jwt.sign(
            { 
                id: user.id, 
                email: user.email, 
                username: user.username,
                role: user.role 
            }, 
            process.env.JWT_SECRET, 
            { expiresIn: '24h' }
        );
        
        // Return user data (excluding password)
        const userData = {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            isActive: user.isActive,
            lastLogin: user.lastLogin
        };
        
        console.log('Login successful for user:', username);
        
        res.json({ 
            message: 'Login successful', 
            token,
            user: userData
        });
        
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            message: 'Error logging in', 
            error: error.message 
        });
    }
};

exports.register = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        
        // Validate input
        if (!username || !email || !password) {
            return res.status(400).json({ 
                message: 'Please provide all required fields' 
            });
        }
        
        // Check if user already exists
        const existingUser = await User.findOne({ username: username.toLowerCase() });
        
        if (existingUser) {
            return res.status(400).json({ 
                message: 'User with this username already exists' 
            });
        }

        const existingEmail = await User.findOne({ email: email.toLowerCase() });
        
        if (existingEmail) {
            return res.status(400).json({ 
                message: 'User with this email already exists' 
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Create new user
        const newUser = await User.create({
            username,
            email,
            password: hashedPassword,
            role: 'user',
            isActive: true,
        });
        
        // Generate token
        const token = jwt.sign(
            { 
                id: newUser.id, 
                email: newUser.email, 
                username: newUser.username,
                role: newUser.role 
            }, 
            process.env.JWT_SECRET, 
            { expiresIn: '24h' }
        );
        
        res.status(201).json({ 
            message: 'Registration successful', 
            token,
            user: {
                id: newUser.id,
                username: newUser.username,
                email: newUser.email,
                role: newUser.role
            }
        });
        
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ 
            message: 'Error registering user', 
            error: error.message 
        });
    }
};

exports.checkUsernameAvailability = async (req, res) => {
  try {
    const { username } = req.body;
    
    if (!username) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username is required' 
      });
    }
    
    const existingUser = await User.findOne({ username: username.toLowerCase() });

    console.log('Checking username availability for:', username, ' - Found user:', existingUser ? existingUser.username : 'No user');
    
    res.json({
      success: true,
      available: !existingUser,
      message: existingUser ? 'Username is already taken' : 'Username is available'
    });
  } catch (error) {
    console.error('Error checking username:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error checking username availability' 
    });
  }
};

exports.checkEmailAvailability = async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is not found.'
      });
    }
    
    const existingEmail = await User.findOne({ email: email.toLowerCase() });

    console.log('Checking email availability for:', email, ' - Found email:', existingEmail ? existingEmail.email : 'No email found');
    
    res.json({
      success: true,
      available: !existingEmail,
      message: existingEmail ? 'Email is already registered' : 'Email is available'
    });
  } catch (error) {
    console.error('Error checking email:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error checking email availability' 
    });
  }
};

exports.getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        const userData = {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            isActive: user.isActive,
            lastLogin: user.lastLogin
        };
        
        res.json({ user: userData });
        
    } catch (error) {
        console.error('Get current user error:', error);
        res.status(500).json({ 
            message: 'Error fetching user data', 
            error: error.message 
        });
    }
};

exports.logout = async (req, res) => {
    try {
        // Get token from Authorization header
        const token = req.header('Authorization')?.replace('Bearer ', '');

        // console.log('Logout attempt with token:', token);
        
        if (!token) {
            return res.status(400).json({ message: 'No token provided' });
        }
        
        // Decode token to get expiration time
        const decoded = jwt.decode(token);
        
        if (!decoded || !decoded.exp) {
            return res.status(400).json({ message: 'Invalid token format' });
        }
        
        // Convert JWT expiration timestamp (seconds) to Date object
        const expiresAt = new Date(decoded.exp * 1000);
        
        // Add token to blacklist
        await BlacklistedToken.create({
            token: token,
            expiresAt: expiresAt
        });
        
        res.json({ 
            message: 'Logout successful. Token has been invalidated.' 
        });
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({ 
            message: 'Error logging out', 
            error: error.message 
        });
    }
};

