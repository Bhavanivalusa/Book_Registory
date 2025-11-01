const API_BASE_URL = 'http://localhost:3001';

const bookList = document.getElementById('bookList');
const bookCount = document.getElementById('bookCount');
const messageDiv = document.getElementById('message');
const loadingMessage = document.getElementById('loadingMessage');
const submitBtn = document.getElementById('submitBtn');

document.addEventListener('DOMContentLoaded', () => {
    console.log('App initialized');
    testConnection();
    loadBooks();
    
    submitBtn.addEventListener('click', handleSubmit);
});

async function testConnection() {
    try {
        console.log('Testing connection to:', API_BASE_URL);
        const response = await fetch(`${API_BASE_URL}/`);
        const data = await response.json();
        console.log('✅ Backend connection successful:', data);
    } catch (error) {
        console.error('❌ Backend connection failed:', error);
        showMessage('Cannot connect to backend server. Make sure it is running on port 3001.', 'error');
    }
}

function showMessage(text, type = 'success') {
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    messageDiv.classList.remove('hidden');
    
    setTimeout(() => {
        messageDiv.classList.add('hidden');
    }, 5000);
}

async function loadBooks() {
    try {
        console.log('Loading books from:', `${API_BASE_URL}/books`);
        loadingMessage.style.display = 'block';
        bookList.innerHTML = '';
        
        const response = await fetch(`${API_BASE_URL}/books`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('Books loaded:', result);
        
        loadingMessage.style.display = 'none';
        
        if (result.success) {
            displayBooks(result.data);
            bookCount.textContent = result.count;
        } else {
            showMessage('Failed to load books', 'error');
        }
    } catch (error) {
        loadingMessage.style.display = 'none';
        console.error('Error loading books:', error);
        
        let errorMessage = 'Error connecting to server. ';
        
        if (error.message.includes('Failed to fetch')) {
            errorMessage += 'Make sure the backend server is running on http://localhost:3000';
        } else {
            errorMessage += error.message;
        }
        
        showMessage(errorMessage, 'error');
        displayEmptyState();
    }
}

function displayBooks(books) {
    if (books.length === 0) {
        displayEmptyState();
        return;
    }
    
    bookList.innerHTML = books.map(book => `
        <div class="book-item">
            <div class="book-title">${escapeHtml(book.title)}</div>
            <div class="book-author">👤 ${escapeHtml(book.author)}</div>
            <div class="book-details">
                <span class="book-id">#${book.book_id}</span>
                <span class="book-price">$${book.price.toFixed(2)}</span>
            </div>
        </div>
    `).join('');
}

function displayEmptyState() {
    bookList.innerHTML = `
        <div class="empty-state">
            <div class="empty-state-icon">📚</div>
            <p>No books in the registry yet.</p>
            <p style="font-size: 0.9rem; margin-top: 10px;">Add your first book to get started!</p>
        </div>
    `;
}

async function handleSubmit() {
    const title = document.getElementById('title').value.trim();
    const author = document.getElementById('author').value.trim();
    const price = parseFloat(document.getElementById('price').value);
    
    const bookData = { title, author, price };
    
    console.log('Submitting book:', bookData);
    
    if (!title || !author || isNaN(price)) {
        showMessage('Please fill in all fields correctly', 'error');
        return;
    }
    
    if (price < 0) {
        showMessage('Price must be a positive number', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/books`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(bookData)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('Book added:', result);
        
        if (result.success) {
            showMessage(`Book "${title}" added successfully!`, 'success');
            document.getElementById('title').value = '';
            document.getElementById('author').value = '';
            document.getElementById('price').value = '';
            loadBooks();
        } else {
            showMessage(result.error || 'Failed to add book', 'error');
        }
    } catch (error) {
        console.error('Error adding book:', error);
        showMessage('Error connecting to server. Make sure the backend is running.', 'error');
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function toggleAPIInfo() {
  const apiContent = document.getElementById('apiContent');
  const toggleIcon = document.getElementById('toggleIcon');

  if (apiContent.classList.contains('hidden')) {
    apiContent.classList.remove('hidden');
    toggleIcon.textContent = '▼';
  } else {
    apiContent.classList.add('hidden');
    toggleIcon.textContent = '▲';
  }
}
