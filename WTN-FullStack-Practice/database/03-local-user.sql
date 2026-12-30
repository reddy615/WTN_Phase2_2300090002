-- Used by Compose after the mysql image creates the campus account.
GRANT ALL PRIVILEGES ON coursedb.* TO 'campus'@'%';
GRANT ALL PRIVILEGES ON marksdb.* TO 'campus'@'%';
