<?php

$storageFolders = [
    '/tmp/framework/views',
    '/tmp/framework/cache',
    '/tmp/framework/sessions',
    '/tmp/bootstrap/cache',
    '/tmp/logs',
];

foreach ($storageFolders as $folder) {
    if (!is_dir($folder)) {
        mkdir($folder, 0755, true);
    }
}

// Initialize SQLite database in /tmp if it doesn't exist
if (!file_exists('/tmp/database.sqlite')) {
    touch('/tmp/database.sqlite');
    try {
        $db = new PDO('sqlite:/tmp/database.sqlite');
        $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        
        $queries = "
            CREATE TABLE IF NOT EXISTS users (
                id VARCHAR(255) PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                phone VARCHAR(50),
                password VARCHAR(255),
                method VARCHAR(50) DEFAULT 'email',
                avatar VARCHAR(255),
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS sessions (
                id VARCHAR(255) PRIMARY KEY,
                user_id INTEGER,
                ip_address VARCHAR(45),
                user_agent TEXT,
                payload TEXT NOT NULL,
                last_activity INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS packages (
                id VARCHAR(255) PRIMARY KEY,
                name VARCHAR(255) UNIQUE NOT NULL,
                price INTEGER NOT NULL,
                priceLabel VARCHAR(100) NOT NULL,
                popular INTEGER DEFAULT 0,
                features TEXT NOT NULL,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS services (
                id VARCHAR(255) PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                icon VARCHAR(50),
                image VARCHAR(255),
                description TEXT,
                shortDesc VARCHAR(255),
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS portfolio (
                id VARCHAR(255) PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                category VARCHAR(100) NOT NULL,
                image VARCHAR(255) NOT NULL,
                images TEXT,
                description TEXT,
                date DATE,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS testimonials (
                id VARCHAR(255) PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                avatar VARCHAR(255),
                rating INTEGER NOT NULL,
                text TEXT NOT NULL,
                package VARCHAR(255),
                status VARCHAR(50) DEFAULT 'pending',
                date VARCHAR(50),
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS inquiries (
                id VARCHAR(255) PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                phone VARCHAR(50) NOT NULL,
                weddingDate DATE,
                package VARCHAR(255),
                message TEXT NOT NULL,
                is_read INTEGER DEFAULT 0,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS chats (
                id VARCHAR(255) PRIMARY KEY,
                userId VARCHAR(255),
                userName VARCHAR(255) NOT NULL,
                messages TEXT NOT NULL,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS company (
                id VARCHAR(50) PRIMARY KEY,
                data TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS admin (
                id VARCHAR(50) PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                password VARCHAR(255) NOT NULL
            );
            INSERT OR IGNORE INTO admin (id, name, email, password) VALUES ('1', 'Admin Dipta', 'Afrieljr16@gmail.com', 'admin123');
        ";
        
        $db->exec($queries);
    } catch (\Throwable $t) {
        error_log("SQLITE_INIT_ERROR: " . $t->getMessage());
    }
}

// Wrap request execution in a try-catch block for clean logging and display
try {
    require __DIR__ . '/../public/index.php';
} catch (\Throwable $e) {
    error_log("API_FATAL_ERROR: " . $e->getMessage() . " in " . $e->getFile() . ":" . $e->getLine());
    
    header("HTTP/1.1 500 Internal Server Error");
    echo "<h1>500 Internal Server Error</h1>";
    echo "<p><strong>Exception:</strong> " . htmlspecialchars($e->getMessage()) . "</p>";
    echo "<p><strong>File:</strong> " . htmlspecialchars($e->getFile()) . ":" . $e->getLine() . "</p>";
    echo "<pre>" . htmlspecialchars($e->getTraceAsString()) . "</pre>";
}
