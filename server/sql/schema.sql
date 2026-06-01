CREATE DATABASE IF NOT EXISTS pickleball_open_play;
USE pickleball_open_play;

CREATE TABLE IF NOT EXISTS players (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  wins INT NOT NULL DEFAULT 0,
  losses INT NOT NULL DEFAULT 0,
  rating DECIMAL(6,2) NOT NULL DEFAULT 50.00,
  highest_rating DECIMAL(6,2) NOT NULL DEFAULT 50.00,
  last_partner_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (last_partner_id) REFERENCES players(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS courts (
  id INT PRIMARY KEY,
  status ENUM('AVAILABLE', 'IN_MATCH', 'WAITING_RESULT') NOT NULL DEFAULT 'AVAILABLE',
  current_match_id INT NULL
);

CREATE TABLE IF NOT EXISTS matches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  court_id INT NOT NULL,
  team_a_player1 INT NOT NULL,
  team_a_player2 INT NOT NULL,
  team_b_player1 INT NOT NULL,
  team_b_player2 INT NOT NULL,
  score_a INT NULL,
  score_b INT NULL,
  winner_team ENUM('A', 'B') NULL,
  status ENUM('IN_MATCH', 'WAITING_RESULT', 'FINISHED') NOT NULL DEFAULT 'IN_MATCH',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  finished_at TIMESTAMP NULL,
  INDEX idx_court_status (court_id, status),
  INDEX idx_finished_at (finished_at),
  FOREIGN KEY (court_id) REFERENCES courts(id),
  FOREIGN KEY (team_a_player1) REFERENCES players(id),
  FOREIGN KEY (team_a_player2) REFERENCES players(id),
  FOREIGN KEY (team_b_player1) REFERENCES players(id),
  FOREIGN KEY (team_b_player2) REFERENCES players(id)
);

CREATE TABLE IF NOT EXISTS queues (
  id INT AUTO_INCREMENT PRIMARY KEY,
  player_id INT NOT NULL UNIQUE,
  queue_type ENUM('winner', 'waiting', 'loser') NOT NULL,
  position INT NOT NULL,
  INDEX idx_queue_type_position (queue_type, position),
  FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE
);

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

INSERT INTO courts (id, status, current_match_id) VALUES
  (1, 'AVAILABLE', NULL),
  (2, 'AVAILABLE', NULL),
  (3, 'AVAILABLE', NULL),
  (4, 'AVAILABLE', NULL),
  (5, 'AVAILABLE', NULL)
ON DUPLICATE KEY UPDATE status = VALUES(status);
