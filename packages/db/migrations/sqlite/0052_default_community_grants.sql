CREATE TABLE `default_community_grants` (
	`community` text NOT NULL,
	`did` text NOT NULL,
	`granted_at` text NOT NULL,
	PRIMARY KEY(`community`, `did`)
);
