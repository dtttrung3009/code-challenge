import app from "./app";
import { initDB } from "./db";

const PORT = 3000;

async function startServer() {
	await initDB();
	app.listen(PORT, () => {
		console.log(`Server running at http://localhost:${PORT}`);
	});
}

startServer();
