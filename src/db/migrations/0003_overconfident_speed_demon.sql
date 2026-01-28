CREATE TABLE `bighit_table` (
	`scheduleSeq` integer PRIMARY KEY NOT NULL,
	`ticketOpenDate` text,
	`ticketCloseDate` text,
	`ticketUrl` text,
	`ticketStatus` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `bighit_table_scheduleSeq_unique` ON `bighit_table` (`scheduleSeq`);--> statement-breakpoint
CREATE INDEX `bighit_index` ON `bighit_table` (`scheduleSeq`);--> statement-breakpoint
CREATE UNIQUE INDEX `bighit_unique` ON `bighit_table` (`scheduleSeq`);