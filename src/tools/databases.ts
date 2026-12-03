import { DatabaseType, type APIDatabaseCertificate } from "@vertracloud/api-types/payloads/v1";
import { z } from "zod";
import { fail, ok, respond } from "../result.js";
import { D, DI, R, W, WI, type ToolDefinition } from "./defs.js";
import { enc, pick, str } from "./util.js";

const id = z.string().min(1).describe("Database ID");
const workspace_id = z.string().optional();
const MOVE_DATABASE =
	"A region move is the change of the database's region (e.g. `ny` to `sp`), asked for in the dashboard; it cannot be started, previewed or canceled with an API key or from here, only read. `status`: queued and running are in progress; ready, rolled_back, failed and canceled are final. While `running`, `phase` says the step (stopping, copying, preparing, restoring, switching, starting, cleaning or rolling_back) and `progress` has `percent` (0-99) plus `done_bytes`, `total_bytes` and `eta_seconds` when known. `rolled_back` means the move failed and the database is back in its original region; `failed` means it could not finish nor go back on its own. On both, `reason` is the error code (MOVE_FAILED, MOVE_TARGET_UNAVAILABLE, MOVE_START_FAILED, MOVE_TIMEOUT, MOVE_STOPPED_AT_TARGET, SNAPSHOT_TOO_LARGE, SNAPSHOT_EXCEEDS_STORAGE or SNAPSHOT_CORRUPTED): tell the user the move did not complete and why. When `ready`, `downtime_seconds` is how long the database was out of service and `result` has what changed (`host`/`port` when they changed, `client_variables_with_old_host` listing the user's own app variables that still hold the old host or port, and `apps_to_restart` for stacks). `origin` is `user` or `platform`.";

const ENGINES = { postgresql: DatabaseType.POSTGRESQL, mongodb: DatabaseType.MONGODB, redis: DatabaseType.REDIS, mysql: DatabaseType.MYSQL } as const;
type EngineName = keyof typeof ENGINES;

export function engineName(type: unknown): EngineName | "unknown" {
	const found = (Object.keys(ENGINES) as EngineName[]).find((name) => ENGINES[name] === type);
	return found ?? "unknown";
}

/** Customer user of databases created since v26.4.8 (no superuser); its default database has the same name. */
const CUSTOMER_USER = "vertracloud";

/**
 * Connection string per engine. Without user/password, returns `null` (never invents a credential).
 * For the `vertracloud` user, MongoDB authenticates against `admin`.
 */
export function connectionString(engine: EngineName | "unknown", parts: { host?: string; port?: number; user?: string; password?: string; database?: string }): string | null {
	const { host, port, user, password, database } = parts;
	if (!host || !port || !user || !password) return null;
	const auth = `${encodeURIComponent(user)}:${encodeURIComponent(password)}`;
	const db = database ? `/${encodeURIComponent(database)}` : "";
	switch (engine) {
		case "postgresql":
			return `postgresql://${auth}@${host}:${port}${db || "/"}?sslmode=verify-ca`;
		case "mysql":
			return `mysql://${auth}@${host}:${port}${db}?ssl-mode=VERIFY_CA`;
		case "redis":
			return `rediss://${auth}@${host}:${port}`;
		case "mongodb":
			return `mongodb://${auth}@${host}:${port}${db}?${user === CUSTOMER_USER ? "authSource=admin&" : ""}tls=true`;
		default:
			return null;
	}
}

export const databasesTools: ToolDefinition[] = [
	{
		name: "list_databases",
		description: "Lists the account's databases with the status of each.",
		group: "databases",
		route: ["GET", "/v1/databases/status"],
		annotations: R,
		inputSchema: {},
		handler: (_args, client) => client.get("/v1/databases/status").then((r) => respond(r)),
	},
	{
		name: "list_database_versions",
		description:
			"Lists, per engine, the version lines a new database can use: `recommended` and `available` (newest first). The keys are the engine type ids (1 PostgreSQL, 2 MongoDB, 3 Redis, 4 MySQL). Use it before `create_database` with `version`.",
		group: "databases",
		route: ["GET", "/v1/databases/versions"],
		annotations: R,
		inputSchema: {},
		handler: (_args, client) => client.get("/v1/databases/versions").then((r) => respond(r)),
	},
	{
		name: "get_database",
		description: "Details of a database: engine, version line (e.g. \"18\"), name, memory, address and port. The version of an existing database cannot be changed. `legacy_host: true` means the database still has its original address: moving it to the current address (resetting its certificates) is done only from the dashboard, so tell the user to do it there; `reset_certificate` answers 403 `WEBSITE_ONLY` for it.",
		group: "databases",
		route: ["GET", "/v1/databases/:id"],
		annotations: R,
		inputSchema: { id, workspace_id },
		handler: (args, client) =>
			client.get(`/v1/databases/${enc(args.id)}`, { workspace_id: str(args.workspace_id) }).then((r) => respond(r)),
	},
	{
		name: "get_database_status",
		description: "Live status (CPU, RAM, disk, uptime) of a database; without `id`, of all of them. `restore_job_id` is set (otherwise `null`) while a restore of the database is queued or running: tell the user it is restoring and follow the job with `get_snapshot_job` (scope `databases`, `resource_id` = the database's id). `move_job_id` is set (otherwise `null`) while a region move of the database is queued or running: tell the user it is being moved and follow it with `get_database_move` (`move_id` = `move_job_id`).",
		group: "databases",
		route: ["GET", "/v1/databases/:id/status"],
		annotations: R,
		inputSchema: { id: id.optional(), workspace_id },
		handler: (args, client) => {
			const dbId = str(args.id);
			const path = dbId ? `/v1/databases/${enc(dbId)}/status` : "/v1/databases/status";
			return client.get(path, { workspace_id: str(args.workspace_id) }).then((r) => respond(r));
		},
	},
	{
		name: "get_database_metrics",
		description: "History of CPU, RAM, storage and network usage of the database. `events` lists the restarts, automatic restarts and crashes in the period, each with the exact moment (`at`), the `kind` (restart, auto_restart or crash) and `out_of_memory` (true when it ran out of memory).",
		group: "databases",
		route: ["GET", "/v1/databases/:id/metrics"],
		annotations: R,
		inputSchema: { id, range: z.enum(["10m", "30m", "24h"]).optional(), workspace_id },
		handler: (args, client) =>
			client
				.get(`/v1/databases/${enc(args.id)}/metrics`, { range: str(args.range), workspace_id: str(args.workspace_id) })
				.then((r) => respond(r)),
	},
	{
		name: "create_database",
		description:
			"Creates a managed database. Accounts without a plan get PLAN_REQUIRED: a paid plan is needed first. `version` is the engine's version line (e.g. \"18\", \"8.4\"); omit it to get the recommended one — call `list_database_versions` to see the valid lines. Wrong lines fail with INVALID_DATABASE_VERSION. The version of an existing database cannot be changed afterwards. With `snapshot_id` the database is created from a snapshot of a database of the same engine: the answer is 202 with `restore_job_id`; the database exists and accepts connections at once, and the data comes back in the background, so follow that job with `get_snapshot_job` (scope `databases`, `resource_id` = the new database's id) until it is ready. If the restore FAILS the database is NOT deleted: it stays, empty or with whatever was written meanwhile, so tell the user the restore failed and the database was created empty. 400 SNAPSHOT_EXCEEDS_STORAGE (`details.required_bytes`, `details.available_bytes`, `details.required_ram_mb`) means the snapshot does not fit in that RAM: retry with at least `required_ram_mb`; SNAPSHOT_VERSION_NEWER means `version` is older than the snapshot's. The answer carries the database's `password` only now: show it to the user right away, say it will not be shown again, and do not store it or repeat it anywhere else. If it is lost, the only way to get another one is `reset_credentials`.",
		group: "databases",
		route: ["POST", "/v1/databases"],
		annotations: W,
		inputSchema: {
			engine: z.enum(["postgresql", "mongodb", "redis", "mysql"]),
			name: z.string(),
			ram: z.number().int().positive().describe("RAM in MB"),
			version: z
				.string()
				.min(1)
				.optional()
				.describe("Engine version line, e.g. \"18\" or \"8.4\" (never a patch). Omitted = the recommended one. Valid lines per engine: `list_database_versions`."),
			snapshot_id: z.string().min(1).optional().describe("Create the database from this snapshot of a database (same engine)"),
			description: z.string().optional(),
			workspace_id: z.string().optional(),
		},
		handler: (args, client) =>
			client
				.post("/v1/databases", {
					type: ENGINES[args.engine as EngineName],
					name: String(args.name),
					ram: Number(args.ram),
					...pick(args, ["version", "description", "workspace_id", "snapshot_id"]),
				})
				.then((r) => respond(r)),
	},
	{
		name: "update_database",
		description: "Changes the database's name, description or memory.",
		group: "databases",
		route: ["PUT", "/v1/databases/:id"],
		annotations: WI,
		inputSchema: { id, name: z.string().optional(), description: z.string().optional(), ram: z.number().int().positive().optional(), workspace_id },
		handler: (args, client) =>
			client
				.put(`/v1/databases/${enc(args.id)}`, pick(args, ["name", "description", "ram"]), { workspace_id: str(args.workspace_id) })
				.then((r) => respond(r)),
	},
	{
		name: "start_database",
		description: "Turns the database on.",
		group: "databases",
		route: ["POST", "/v1/databases/:id/start"],
		annotations: WI,
		inputSchema: { id, workspace_id },
		handler: (args, client) =>
			client.post(`/v1/databases/${enc(args.id)}/start`, undefined, { workspace_id: str(args.workspace_id) }).then((r) => respond(r)),
	},
	{
		name: "stop_database",
		description: "Turns the database off.",
		group: "databases",
		route: ["POST", "/v1/databases/:id/stop"],
		annotations: DI,
		inputSchema: { id, workspace_id },
		handler: (args, client) =>
			client.post(`/v1/databases/${enc(args.id)}/stop`, undefined, { workspace_id: str(args.workspace_id) }).then((r) => respond(r)),
	},
	{
		name: "reset_database",
		description:
			"DELETES ALL DATA in the database and leaves it empty. It runs right away and cannot be undone: to keep a copy, call `create_snapshot` first.",
		group: "databases",
		route: ["POST", "/v1/databases/:id/reset"],
		annotations: D,
		inputSchema: { id, workspace_id },
		handler: (args, client) =>
			client.post(`/v1/databases/${enc(args.id)}/reset`, undefined, { workspace_id: str(args.workspace_id) }).then((r) => respond(r)),
	},
	{
		name: "delete_database",
		description:
			"Permanently deletes the database, along with the data inside it. It runs right away and cannot be undone: to keep a copy, call `create_snapshot` first.",
		group: "databases",
		route: ["DELETE", "/v1/databases/:id"],
		annotations: D,
		inputSchema: { id, workspace_id },
		handler: (args, client) =>
			client.delete(`/v1/databases/${enc(args.id)}`, { workspace_id: str(args.workspace_id) }).then((r) => respond(r)),
	},
	{
		name: "get_connection_info",
		description:
			"Data to connect to the database: address, port, engine, user name, CA certificate in PEM and a connection string (with a `<password>` placeholder, since the API never returns the password). This server does not run queries — you're the one who connects. With `app_id` (an application linked to this database in a stack) it also returns `how_to_connect`: code in the application's language, with the real names of the variables the platform injected.",
		group: "databases",
		route: ["GET", "/v1/databases/:id/credentials/certificate"],
		annotations: R,
		inputSchema: {
			id,
			app_id: z.string().optional().describe("Application linked to this database in a stack; adds the \"how to connect\" code for it"),
			workspace_id,
		},
		handler: async (args, client) => {
			const query = { workspace_id: str(args.workspace_id) };
			const [db, cert] = await Promise.all([
				client.get<Record<string, unknown>>(`/v1/databases/${enc(args.id)}`, query),
				client.get<APIDatabaseCertificate>(`/v1/databases/${enc(args.id)}/credentials/certificate`, query),
			]);
			if (!db.ok) return fail(db.body);

			const body = db.body as Record<string, unknown>;
			const engine = engineName(body.type);
			const parts = {
				host: str(body.host),
				port: body.port === undefined ? undefined : Number(body.port),
				// The API returns `username` (`vertracloud` on databases created since v26.4.8; the engine's own
				// user on older ones). It never returns the password; the database name is only implied for `vertracloud`.
				user: str(body.username ?? body.user),
				password: str(body.password),
				database: str(body.database ?? body.database_name) ?? (str(body.username) === CUSTOMER_USER ? CUSTOMER_USER : undefined),
			};
			const appId = str(args.app_id);
			const stackId = str(body.stack_id);
			let howToConnect: unknown = null;
			let howToConnectNote: string | undefined;
			let howToConnectError: unknown;
			if (appId !== undefined) {
				if (!stackId) {
					howToConnectNote = "This database is not in a stack, so there is no link to an application to build the code from.";
				} else {
					const conn = await client.get(`/v1/stacks/${enc(stackId)}/connection`, { app_id: appId, workspace_id: query.workspace_id });
					if (conn.ok) howToConnect = conn.body;
					else howToConnectError = conn.body;
				}
			}
			const ca = cert.ok ? (cert.body as APIDatabaseCertificate).ca : undefined;
			return ok({
				id: body.id,
				engine,
				version: body.version ?? null,
				host: parts.host,
				port: parts.port,
				user: parts.user ?? null,
				password: parts.password ?? null,
				database: parts.database ?? null,
				ca_pem: typeof ca === "string" ? ca : null,
				ca_error: cert.ok ? undefined : cert.body,
				connection_string: connectionString(engine, parts),
				// Same URL with a placeholder instead of the password, when only the password is missing.
				connection_string_template: parts.password ? undefined : connectionString(engine, { ...parts, password: "<password>" })?.replace("%3Cpassword%3E", "<password>"),
				...(appId !== undefined
					? { how_to_connect: howToConnect, how_to_connect_note: howToConnectNote, how_to_connect_error: howToConnectError }
					: {}),
				note:
					parts.user && parts.password
						? undefined
						: "The password is not returned by the API on this read — use the one you saved when the database was created, or generate a new one with `reset_credentials`.",
			});
		},
	},
	{
		name: "reset_credentials",
		description: "Generates a new password for the database and returns it. Anyone connected with the old password gets disconnected.",
		group: "databases",
		route: ["POST", "/v1/databases/:id/credentials/reset"],
		annotations: D,
		inputSchema: { id, workspace_id },
		handler: (args, client) =>
			client
				.post(`/v1/databases/${enc(args.id)}/credentials/reset`, undefined, { workspace_id: str(args.workspace_id) })
				.then((r) => respond(r)),
	},
	{
		name: "reset_certificate",
		description: "Issues a new certificate for the database. Anyone using the old certificate stops being able to connect. If `get_database` shows `legacy_host: true`, do not call it: moving that database to the current address (it changes the connection URL) is done only from the dashboard, so tell the user to do it there; the call answers 403 `WEBSITE_ONLY`. Otherwise the answer carries `host`, the connection address (unchanged), `client_variables_with_old_host` (empty, as the address does not change) and `apps_to_restart`, the applications that must restart to read the new certificate.",
		group: "databases",
		route: ["POST", "/v1/databases/:id/credentials/certificate/reset"],
		annotations: D,
		inputSchema: { id, workspace_id },
		handler: (args, client) =>
			client
				.post(`/v1/databases/${enc(args.id)}/credentials/certificate/reset`, undefined, { workspace_id: str(args.workspace_id) })
				.then((r) => respond(r)),
	},
	{
		name: "list_database_moves",
		description:
			"Lists the most recent region moves of a database, newest first (`limit` 1 to 20, default 5). " + MOVE_DATABASE,
		group: "databases",
		route: ["GET", "/v1/databases/:id/moves"],
		annotations: R,
		inputSchema: { id, limit: z.number().int().min(1).max(20).optional().describe("How many moves (default 5, max 20)"), workspace_id },
		handler: (args, client) =>
			client
				.get(`/v1/databases/${enc(args.id)}/moves`, { limit: args.limit === undefined ? undefined : Number(args.limit), workspace_id: str(args.workspace_id) })
				.then((r) => respond(r)),
	},
	{
		name: "get_database_move",
		description:
			"Reads one region move of a database in full (`move_id` comes from `list_database_moves`, or from `move_job_id` in `get_database_status` while a move is in progress). " + MOVE_DATABASE + " An unknown `move_id`, or one of another database, is 404 MOVE_NOT_FOUND. Repeat the call every few seconds to follow a running move.",
		group: "databases",
		route: ["GET", "/v1/databases/:id/moves/:move_id"],
		annotations: R,
		inputSchema: { id, move_id: z.string().min(1).describe("The move to read"), workspace_id },
		handler: (args, client) =>
			client.get(`/v1/databases/${enc(args.id)}/moves/${enc(args.move_id)}`, { workspace_id: str(args.workspace_id) }).then((r) => respond(r)),
	},
];
