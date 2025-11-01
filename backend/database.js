const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create/Connect to SQLite database
const dbPath = path.resolve(__dirname, process.env.DB_FILE || 'books.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to database:', err.message);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Create Books table if it doesn't exist
const createTable = () => {
  const sql = `
    CREATE TABLE IF NOT EXISTS books (
      book_id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      price REAL NOT NULL CHECK(price >= 0)
    )
  `;

  db.run(sql, (err) => {
    if (err) {
      console.error('Error creating table:', err.message);
    } else {
      console.log('Books table ready');
    }
  });
};

// Initialize database
createTable();

// Database operations
const dbOperations = {
  // Get all books
  getAllBooks: () => {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM books ORDER BY book_id DESC';
      db.all(sql, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  },

  // Insert a new book
  insertBook: (title, author, price) => {
    return new Promise((resolve, reject) => {
      const sql = 'INSERT INTO books (title, author, price) VALUES (?, ?, ?)';
      db.run(sql, [title, author, price], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({
            book_id: this.lastID,
            title,
            author,
            price
          });
        }
      });
    });
  },

  // Get book by ID
  getBookById: (id) => {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM books WHERE book_id = ?';
      db.get(sql, [id], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }
};

module.exports = dbOperations;