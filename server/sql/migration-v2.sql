USE pickleball_open_play;

ALTER TABLE players
  MODIFY COLUMN rating DECIMAL(6,2) NOT NULL DEFAULT 50.00,
  ADD COLUMN IF NOT EXISTS highest_rating DECIMAL(6,2) NOT NULL DEFAULT 50.00,
  ADD COLUMN IF NOT EXISTS last_partner_id INT NULL;

UPDATE players SET rating = 50.00, highest_rating = 50.00 WHERE rating >= 100;

ALTER TABLE matches ADD INDEX IF NOT EXISTS idx_finished_at (finished_at);

CREATE TABLE IF NOT EXISTS match_rating_changes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  match_id INT NOT NULL,
  player_id INT NOT NULL,
  rating_before DECIMAL(6,2) NOT NULL,
  rating_after DECIMAL(6,2) NOT NULL,
  rating_change DECIMAL(6,2) NOT NULL,
  FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE,
  FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE,
  INDEX idx_match (match_id),
  INDEX idx_player (player_id)
);

CREATE TABLE IF NOT EXISTS daily_player_stats (
  id INT AUTO_INCREMENT PRIMARY KEY,
  player_id INT NOT NULL,
  stat_date DATE NOT NULL,
  wins INT NOT NULL DEFAULT 0,
  losses INT NOT NULL DEFAULT 0,
  matches_played INT NOT NULL DEFAULT 0,
  rating_end DECIMAL(6,2) NOT NULL,
  rating_change DECIMAL(6,2) NOT NULL DEFAULT 0,
  UNIQUE KEY uk_player_date (player_id, stat_date),
  FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE,
  INDEX idx_stat_date (stat_date)
);

CREATE TABLE IF NOT EXISTS monthly_player_stats (
  id INT AUTO_INCREMENT PRIMARY KEY,
  player_id INT NOT NULL,
  year INT NOT NULL,
  month INT NOT NULL,
  wins INT NOT NULL DEFAULT 0,
  losses INT NOT NULL DEFAULT 0,
  matches_played INT NOT NULL DEFAULT 0,
  rating_end DECIMAL(6,2) NOT NULL,
  rating_change DECIMAL(6,2) NOT NULL DEFAULT 0,
  UNIQUE KEY uk_player_month (player_id, year, month),
  FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE,
  INDEX idx_year_month (year, month)
);
