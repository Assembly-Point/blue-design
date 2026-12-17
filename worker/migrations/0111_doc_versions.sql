CREATE TABLE IF NOT EXISTS `doc_versions` (
	`owner` text NOT NULL,
	`id` text NOT NULL,
	`updated_at` integer NOT NULL,
	`name` text NOT NULL,
	`data` text NOT NULL,
	PRIMARY KEY (`owner`, `id`, `updated_at`)
);
