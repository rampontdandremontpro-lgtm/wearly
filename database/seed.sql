-- Donnees fictives de demonstration. A executer UNE FOIS apres schema.sql.
-- Les chemins d'images sont a remplacer par des URL ou assets reels du frontend.
USE wearly;
START TRANSACTION;

INSERT INTO users (id, username, email) VALUES (1, 'demo', 'demo@example.com');
INSERT INTO categories (id, name) VALUES (1, 'Hauts'), (2, 'Bas'), (3, 'Chaussures'), (4, 'Accessoires');
INSERT INTO brands (id, name) VALUES (1, 'Marque demo');
INSERT INTO colors (id, name, hex_code) VALUES (1, 'Blanc', '#FFFFFF'), (2, 'Bleu', '#304E79'), (3, 'Noir', '#202020');

INSERT INTO clothes (id, user_id, category_id, brand_id, name, image_url, size, is_favorite) VALUES
    (1, 1, 1, 1, 'T-shirt blanc', '/images/tshirt.jpg', 'M', TRUE),
    (2, 1, 2, NULL, 'Jean bleu', '/images/jean.jpg', '38', FALSE),
    (3, 1, 1, NULL, 'Pull raye', '/images/pull.jpg', 'M', FALSE);
INSERT INTO clothing_colors (clothes_id, color_id) VALUES (1, 1), (2, 2), (3, 1), (3, 3);

INSERT INTO outfits (id, user_id, name, description) VALUES (1, 1, 'Look casual', 'T-shirt et jean');
INSERT INTO outfit_clothes (outfit_id, clothes_id) VALUES (1, 1), (1, 2);

-- Bonus : profil totalement fictif, non lie a des mensurations reelles.
INSERT INTO avatars (id, user_id, base_model, morphology, skin_color) VALUES (1, 1, 'female', NULL, NULL);
INSERT INTO body_measurements (avatar_id, height_cm, weight_kg, chest_cm, waist_cm, hip_cm)
VALUES (1, 170.00, 65.00, 90.00, 75.00, 98.00);
COMMIT;