CREATE TABLE IF NOT EXISTS `snapshots` (
	`scope` text NOT NULL,
	`rev` integer NOT NULL,
	`payload` text NOT NULL,
	`saved` integer NOT NULL,
	PRIMARY KEY(`scope`, `rev`)
);
