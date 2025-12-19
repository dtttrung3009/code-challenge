import sqlite3 from "sqlite3";
import { open } from "sqlite";

export const dbPromise = open({
	filename: "./database.sqlite",
	driver: sqlite3.Database,
});

export async function initDB() {
	const db = await dbPromise;
	await db.exec(`
		CREATE TABLE IF NOT EXISTS items (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			name TEXT NOT NULL,
			description TEXT,
			created_at DATETIME DEFAULT CURRENT_TIMESTAMP
		)
	`);
}
