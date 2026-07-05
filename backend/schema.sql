CREATE DATABASE IF NOT EXISTS releasebot;
USE releasebot;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE artists (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  name VARCHAR(150) NOT NULL,
  genre VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE releases (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  artist_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  type ENUM('single', 'ep', 'album') NOT NULL,
  release_date DATE NOT NULL,
  genre VARCHAR(100),
  distributor VARCHAR(150),
  cover_url TEXT,
  priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
  status ENUM('draft', 'pending', 'published', 'cancelled') DEFAULT 'draft',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (artist_id) REFERENCES artists(id) ON DELETE CASCADE
);

CREATE TABLE campaigns (
  id INT AUTO_INCREMENT PRIMARY KEY,
  release_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  plan TEXT NOT NULL,
  status ENUM('draft', 'active', 'completed') DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (release_id) REFERENCES releases(id) ON DELETE CASCADE
);

CREATE TABLE chat_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_message TEXT NOT NULL,
  ai_response TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (id, name, email, password_hash, role) VALUES
(1, 'Admin', 'admin@releasebot.pt', '$2b$10$Zs4ZXxcqqa42CxeFKCwj/uStZUeAPD44KDv9Q87sEzDLD72V5J2F2', 'admin'),
(2, 'User', 'user@releasebot.pt', '$2b$10$gRxQ7zo7W4zrFwODPVUbduMOjwKbW4RObcN36x4NLpvJJdiREuOfm', 'user')
ON DUPLICATE KEY UPDATE email = VALUES(email);

INSERT INTO artists (user_id, name, genre) VALUES
(1, 'António Figueira', 'Pop'),
(1, 'Luna Norte', 'Electronic');

INSERT INTO releases (user_id, artist_id, title, type, release_date, genre, distributor, status, notes) VALUES
(1, 1, 'Noites de Maio', 'single', '2026-06-15', 'Pop', 'DistroKid', 'pending', 'Single de verão'),
(1, 2, 'After Hours Sketches', 'ep', '2026-07-05', 'Electronic', 'CD Baby', 'draft', 'EP com quatro faixas');
