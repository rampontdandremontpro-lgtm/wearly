-- Wearly V1 — Schéma compatible MariaDB 10.4.32 (fourni par XAMPP), moteur InnoDB.
-- Collation utf8mb4_unicode_ci (équivalent MariaDB de utf8mb4_0900_ai_ci de MySQL 8).
-- A executer sur une base neuve. Aucun DROP destructif.
CREATE DATABASE IF NOT EXISTS wearly
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE wearly;

CREATE TABLE users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(80) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE categories (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE brands (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE colors (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    hex_code CHAR(7) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE clothes (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    category_id INT UNSIGNED NOT NULL,
    brand_id INT UNSIGNED NULL,
    name VARCHAR(100) NOT NULL,
    image_url VARCHAR(2048) NOT NULL,
    size VARCHAR(30) NULL,
    is_favorite BOOLEAN NOT NULL DEFAULT FALSE,
    INDEX idx_clothes_user_category (user_id, category_id),
    INDEX idx_clothes_category (category_id),
    INDEX idx_clothes_brand (brand_id),
    CONSTRAINT fk_clothes_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_clothes_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
    CONSTRAINT fk_clothes_brand FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE SET NULL,
    CONSTRAINT chk_clothes_favorite CHECK (is_favorite IN (0, 1))
) ENGINE=InnoDB;

CREATE TABLE clothing_colors (
    clothes_id INT UNSIGNED NOT NULL,
    color_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (clothes_id, color_id),
    INDEX idx_clothing_colors_color (color_id),
    CONSTRAINT fk_clothing_colors_clothes FOREIGN KEY (clothes_id) REFERENCES clothes(id) ON DELETE CASCADE,
    CONSTRAINT fk_clothing_colors_color FOREIGN KEY (color_id) REFERENCES colors(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE outfits (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_outfits_user_created (user_id, created_at),
    CONSTRAINT fk_outfits_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE outfit_clothes (
    outfit_id INT UNSIGNED NOT NULL,
    clothes_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (outfit_id, clothes_id),
    INDEX idx_outfit_clothes_clothes (clothes_id),
    CONSTRAINT fk_outfit_clothes_outfit FOREIGN KEY (outfit_id) REFERENCES outfits(id) ON DELETE CASCADE,
    CONSTRAINT fk_outfit_clothes_clothes FOREIGN KEY (clothes_id) REFERENCES clothes(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE avatars (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL UNIQUE,
    base_model ENUM('female', 'male') NOT NULL,
    morphology ENUM('A', 'V', 'H', 'X', 'O') NULL,
    skin_color CHAR(7) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_avatars_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE body_measurements (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    avatar_id INT UNSIGNED NOT NULL UNIQUE,
    height_cm DECIMAL(5,2) NULL,
    weight_kg DECIMAL(5,2) NULL,
    chest_cm DECIMAL(5,2) NULL,
    waist_cm DECIMAL(5,2) NULL,
    hip_cm DECIMAL(5,2) NULL,
    CONSTRAINT fk_measurements_avatar FOREIGN KEY (avatar_id) REFERENCES avatars(id) ON DELETE CASCADE,
    CONSTRAINT chk_height_positive CHECK (height_cm > 0),
    CONSTRAINT chk_weight_positive CHECK (weight_kg > 0),
    CONSTRAINT chk_chest_positive CHECK (chest_cm > 0),
    CONSTRAINT chk_waist_positive CHECK (waist_cm > 0),
    CONSTRAINT chk_hip_positive CHECK (hip_cm > 0)
) ENGINE=InnoDB;

-- A valider dans le backend : couleurs hexadecimales, URL, noms non vides,
-- au moins une couleur par vetement, au moins un vetement par tenue,
-- meme proprietaire pour tenue et vetements, suppression sans tenue vide.
-- Utiliser des transactions et des verrous coherents pour ces invariants.