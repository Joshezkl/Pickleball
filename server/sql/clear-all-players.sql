-- Wipe all players and reset live session (courts stay)
USE pickleball_open_play;

SET FOREIGN_KEY_CHECKS = 0;

DELETE FROM queues;
DELETE FROM match_rating_changes;
DELETE FROM daily_player_stats;
DELETE FROM monthly_player_stats;

UPDATE courts SET status = 'AVAILABLE', current_match_id = NULL;
DELETE FROM matches;

UPDATE players SET last_partner_id = NULL;
DELETE FROM players;

SET FOREIGN_KEY_CHECKS = 1;
