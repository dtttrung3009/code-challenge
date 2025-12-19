import { Request, Response } from "express";
import { dbPromise } from "../db";

export async function createItem(req: Request, res: Response) {
	const { name, description } = req.body;

	if (!name) {
		return res.status(400).json({ error: "Name is required" });
	}

	const db = await dbPromise;
	const result = await db.run(
		"INSERT INTO items (name, description) VALUES (?, ?)",
		name,
		description || null
	);

	res.status(201).json({ id: result.lastID, name, description });
}

export async function listItems(req: Request, res: Response) {
	const { name } = req.query;
	const db = await dbPromise;

	let query = "SELECT * FROM items";
	const params: any[] = [];

	if (name) {
		query += " WHERE name LIKE ?";
		params.push(`%${name}%`);
	}

	const items = await db.all(query, params);
	res.json(items);
}

export async function getItem(req: Request, res: Response) {
	const db = await dbPromise;
	const item = await db.get(
		"SELECT * FROM items WHERE id = ?",
		req.params.id
	);

	if (!item) {
		return res.status(404).json({ error: "Item not found" });
	}

	res.json(item);
}

export async function updateItem(req: Request, res: Response) {
	const { name, description } = req.body;
	const db = await dbPromise;

	const result = await db.run(
		"UPDATE items SET name = ?, description = ? WHERE id = ?",
		name,
		description,
		req.params.id
	);

	if (result.changes === 0) {
		return res.status(404).json({ error: "Item not found" });
	}

	res.json({ message: "Item updated" });
}

export async function deleteItem(req: Request, res: Response) {
	const db = await dbPromise;
	const result = await db.run(
		"DELETE FROM items WHERE id = ?",
		req.params.id
	);

	if (result.changes === 0) {
		return res.status(404).json({ error: "Item not found" });
	}

	res.json({ message: "Item deleted" });
}
