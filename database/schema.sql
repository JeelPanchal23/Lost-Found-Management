-- =========================================================
-- Lost & Found Management System - Database Schema
-- Database: MySQL
-- =========================================================

CREATE DATABASE IF NOT EXISTS lost_found_db;
USE lost_found_db;

-- Drop existing tables if re-initialising
DROP TABLE IF EXISTS items;
DROP TABLE IF EXISTS users;

-- ---------------------------------------------------------
-- 1. Users Table
-- Stores user & admin accounts for authentication and ownership
-- ---------------------------------------------------------
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------
-- 2. Items Table
-- Stores lost and found item reports
-- ---------------------------------------------------------
CREATE TABLE items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type ENUM('lost', 'found') NOT NULL,
  item_name VARCHAR(150) NOT NULL,
  category VARCHAR(50) NOT NULL,
  description TEXT NOT NULL,
  location VARCHAR(150) NOT NULL,
  date DATE NOT NULL,
  image VARCHAR(255) DEFAULT NULL,
  identifying_marks TEXT DEFAULT NULL,
  contact_info VARCHAR(150) DEFAULT NULL,
  status ENUM('active', 'resolved') DEFAULT 'active',
  approval_status ENUM('pending', 'approved', 'rejected') DEFAULT 'approved',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_type (type),
  INDEX idx_category (category),
  INDEX idx_status (status),
  INDEX idx_approval (approval_status),
  INDEX idx_location (location)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------
-- Seed Initial Sample Data for Campus Demonstration
-- Default Admin: admin@college.edu / admin123
-- Default User Password: 'password123'
-- User Account (Jeel): jeel@college.edu / user123
-- ---------------------------------------------------------
INSERT INTO users (id, name, email, phone, password, role) VALUES
(1, 'Aarav Sharma', 'aarav.sharma@college.edu', '+91 9876543210', '$2a$10$DKfHEo2m4MYwaU37Zzxiz.gnOU3nE5ovO7Dz.99xplxTuZrcsV1PO', 'user'),
(2, 'Priya Patel', 'priya.patel@college.edu', '+91 9876543211', '$2a$10$DKfHEo2m4MYwaU37Zzxiz.gnOU3nE5ovO7Dz.99xplxTuZrcsV1PO', 'user'),
(3, 'Rohan Verma', 'rohan.verma@college.edu', '+91 9876543212', '$2a$10$DKfHEo2m4MYwaU37Zzxiz.gnOU3nE5ovO7Dz.99xplxTuZrcsV1PO', 'user'),
(4, 'Campus Administrator', 'admin@college.edu', '+91 9999900000', '$2a$10$stxpskcEKcfqhvu1vgaDnugQf5fO6al6i2E99rCE.enaqOXOEQ9j6', 'admin'),
(5, 'Jeel Student', 'jeel@college.edu', '+91 9876500000', '$2a$10$B6gLTcQXqMlaoyA26yubAOs9gWLUUJm67vMxxfcjMxrcOJCzi06MS', 'user');

INSERT INTO items (id, user_id, type, item_name, category, description, location, date, image, identifying_marks, contact_info, status, approval_status) VALUES
(1, 1, 'lost', 'Blue Dell XPS 15 Laptop', 'Electronics', 'Dark grey/blue Dell XPS 15 laptop with stickers on the top cover including a GitHub and React sticker.', 'Central Library 2nd Floor', '2026-08-10', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80', 'GitHub & React stickers on cover', 'Contact Aarav at 9876543210', 'active', 'approved'),
(2, 2, 'found', 'Black Leather Wallet', 'Accessories', 'Found a black genuine leather mens wallet containing a student identity card and some cash.', 'Student Union Cafeteria', '2026-08-11', 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop&q=80', 'Initial initials R.V. written inside card slot', 'Handed over to Cafeteria Desk / Call Priya', 'active', 'approved'),
(3, 3, 'lost', 'Samsung Galaxy S23 Ultra (Black)', 'Electronics', 'Black Samsung Galaxy S23 Ultra phone with a clear silicon protective case. Screen was locked.', 'Main Auditorium Hall B', '2026-08-12', 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80', 'Clear case with a slight scratch near camera module', 'Rohan - 9876543212', 'active', 'approved'),
(4, 1, 'found', 'Samsung Black Smartphone', 'Electronics', 'Found a black Samsung mobile phone resting on row 4 seat near auditorium stage.', 'Main Auditorium Hall B', '2026-08-12', 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&auto=format&fit=crop&q=80', 'Transparent silicone case', 'Contact Campus Security Desk', 'active', 'approved'),
(5, 2, 'lost', 'Engineering Mathematics Vol 2 Textbook', 'Books', 'Hardcover textbook by H.K. Dass with handwritten study notes in blue ink on chapter 3.', 'Science Block Lab 102', '2026-08-09', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80', 'Name written on 1st page', 'Priya Patel', 'resolved', 'approved'),
(6, 3, 'found', 'Keyring with 3 Brass Keys & Blue Fob', 'Keys', 'Set of 3 door keys attached to a blue rubber keyring fob labeled Room 204.', 'Sports Complex Basketball Court', '2026-08-13', 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=600&auto=format&fit=crop&q=80', 'Blue rubber fob with number 204', 'Sports Office Desk', 'active', 'approved'),
(7, 1, 'lost', 'Sony Wireless Headphones (Black)', 'Electronics', 'Over-ear Sony WH-1000XM4 wireless noise cancelling headphones in black hard case.', 'Library 1st Floor Study Pod', '2026-08-13', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80', 'Scratch on left ear cup', 'Aarav - 9876543210', 'active', 'pending');
