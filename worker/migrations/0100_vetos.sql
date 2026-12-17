CREATE TABLE IF NOT EXISTS `vetos` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`verdict` text,
	`comment` text DEFAULT '' NOT NULL,
	`updated_at` integer NOT NULL
);
