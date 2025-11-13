const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const router = express.Router();
const SECRET_KEY = 'myfirstproject';

// Signup
router.post('/signup', async (req, res) => {
  console.log('Signup request received');
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'Email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ name, email, password: hashedPassword, phone, role: 'Client' });
    await newUser.save();

    const token = jwt.sign({ id: newUser._id, role: newUser.role }, SECRET_KEY);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: newUser._id, name: newUser.name, email: newUser.email, phone: newUser.phone, role: newUser.role },
    });
  } catch (error) {
    console.error('Signup Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    console.log('Login request received:', req.body);
    const { email, password } = req.body;

    // Handle admin login
    if (email === 'admin123@gmail.com' && password === 'admin123') {
      console.log('Admin login attempt successful');
      const adminToken = jwt.sign(
        { 
          id: 'admin',
          role: 'Admin',
          email: email
        },
        SECRET_KEY
      );
      
      return res.json({
        token: adminToken,
        user: {
          id: 'admin',
          name: 'Administrator',
          email: email,
          role: 'Admin'
        }
      });
    }

    // Regular user login
    const user = await User.findOne({ email });
    if (!user) {
      console.log('User not found:', email);
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log('Password incorrect for user:', email);
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Generate token for regular user
    const token = jwt.sign(
      { 
        id: user._id,
        role: 'Client',
        email: user.email 
      },
      SECRET_KEY
    );

    console.log('Regular user login successful:', user.email);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: 'Client'
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Signup
router.post('/signup', async (req, res) => {
  console.log('Signup request received');
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'Email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ name, email, password: hashedPassword, phone, role: 'Client' });
    await newUser.save();

    const token = jwt.sign({ id: newUser._id, role: newUser.role }, SECRET_KEY);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: newUser._id, name: newUser.name, email: newUser.email, phone: newUser.phone, role: newUser.role },
    });
  } catch (error) {
    console.error('Signup Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  console.log('Login request received');
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      console.log('User not found');
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Special case for admin login
    if (email === 'admin123@gmail.com' && password === 'admin123') {
      console.log('Admin login attempt successful');
      const adminToken = jwt.sign(
        { 
          id: 'admin',
          role: 'Admin',
          email: email
        },
        SECRET_KEY
      );
      return res.json({
        token: adminToken,
        user: {
          id: 'admin',
          name: 'Administrator',
          email: email,
          role: 'Admin'
        }
      });
    }

    // Regular user login
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log('Incorrect password');
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Generate token for regular user
    const token = jwt.sign(
      { 
        id: user._id, 
        role: 'Client',
        email: user.email 
      }, 
      SECRET_KEY
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role,
      },
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ 
      message: 'Server error during login',
      error: error.message 
    });
  }
});

module.exports = router;