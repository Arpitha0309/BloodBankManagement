CREATE TABLE `blood_inventory` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`blood_type` text NOT NULL,
	`quantity_ml` integer NOT NULL,
	`expiry_date` text NOT NULL,
	`status` text DEFAULT 'available' NOT NULL,
	`collection_date` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `blood_requests` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`patient_name` text NOT NULL,
	`hospital_name` text NOT NULL,
	`blood_type` text NOT NULL,
	`quantity_ml` integer NOT NULL,
	`urgency` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`request_date` text NOT NULL,
	`required_by_date` text NOT NULL,
	`contact_phone` text NOT NULL,
	`contact_email` text NOT NULL,
	`reason` text NOT NULL,
	`approved_by` text,
	`fulfilled_date` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `donations` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`donor_id` integer NOT NULL,
	`donation_date` text NOT NULL,
	`quantity_ml` integer NOT NULL,
	`blood_type` text NOT NULL,
	`hemoglobin_level` text NOT NULL,
	`blood_pressure` text NOT NULL,
	`status` text DEFAULT 'completed' NOT NULL,
	`notes` text,
	`created_at` text NOT NULL,
	FOREIGN KEY (`donor_id`) REFERENCES `donors`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `donors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text NOT NULL,
	`blood_type` text NOT NULL,
	`date_of_birth` text NOT NULL,
	`gender` text NOT NULL,
	`address` text NOT NULL,
	`last_donation_date` text,
	`total_donations` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `donors_email_unique` ON `donors` (`email`);