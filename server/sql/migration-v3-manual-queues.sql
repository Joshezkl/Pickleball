USE pickleball_open_play;

-- Move any waiting-queue players into winner queue
UPDATE queues SET queue_type = 'winner' WHERE queue_type = 'waiting';
