CREATE TABLE `liked_verses` (
	`id` integer PRIMARY KEY NOT NULL,
	`content` text NOT NULL,
	`book_name` text NOT NULL,
	`chapter` integer NOT NULL,
	`verse` integer NOT NULL,
	`book_id` integer NOT NULL,
	`created_at` integer NOT NULL
);
