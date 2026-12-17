CREATE TABLE `items` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`done` integer DEFAULT false NOT NULL,
	`rev` integer DEFAULT 1 NOT NULL,
	`updated_at` integer NOT NULL
);
