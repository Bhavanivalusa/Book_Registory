console.log('Starting server...');
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware - CORS Configuration
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Add logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Book Registry API',
    status: 'Running',
    endpoints: {
      'GET /books': 'Get all books',
      'POST /books': 'Add a new book',
      'GET /books/:id': 'Get a book by ID'
    }
  });
});

// GET /books - Retrieve all books
app.get('/books', async (req, res) => {
  console.log('Fetching all books...');
  try {
    const books = await db.getAllBooks();
    console.log(`Found ${books.length} books`);
    res.json({
      success: true,
      count: books.length,
      data: books
    });
  } catch (error) {
    console.error('Error fetching books:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve books',
      message: error.message
    });
  }
});

// GET /books/:id - Get a specific book
app.get('/books/:id', async (req, res) => {
  try {
    const book = await db.getBookById(req.params.id);
    if (book) {
      res.json({
        success: true,
        data: book
      });
    } else {
      res.status(404).json({
        success: false,
        error: 'Book not found'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve book',
      message: error.message
    });
  }
});

// POST /books - Insert a new book
app.post('/books', async (req, res) => {
  console.log('Adding new book:', req.body);
  const { title, author, price } = req.body;

  // Validation
  if (!title || !author || price === undefined) {
    return res.status(400).json({
      success: false,
      error: 'Missing required fields',
      required: ['title', 'author', 'price']
    });
  }

  if (isNaN(price) || price < 0) {
    return res.status(400).json({
      success: false,
      error: 'Price must be a positive number'
    });
  }

  try {
    const newBook = await db.insertBook(title, author, parseFloat(price));
    console.log('Book added successfully:', newBook);
    res.status(201).json({
      success: true,
      message: 'Book added successfully',
      data: newBook
    });
  } catch (error) {
    console.error('Error adding book:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to add book',
      message: error.message
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log('=================================');
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log('=================================');
  console.log('Available endpoints:');
  console.log(`  GET  http://localhost:${PORT}/books`);
  console.log(`  POST http://localhost:${PORT}/books`);
  console.log('=================================');
});