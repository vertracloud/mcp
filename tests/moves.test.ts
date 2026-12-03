import assert from "node:assert/strict";
import { test } from "vitest";
import { VertraClient } from "../src/client.js";
import { toolScope, tools } from "../src/tools/index.js";
import { parseResult, stubFetch } from "./helpers.js";

function tool(name: string) {
	const found = tools.find((t) => t.name === name);
	if (!found) throw new Error(`tool ${name} not found`);
	return found;
}

const move = { id: "m1", resource_id: "r1", status: "running", phase: "copying", progress: { percent: 40 } };

test("tools de troca de região: escopo derivado do catálogo", () => {
	assert.equal(toolScope(tool("list_app_moves")), "apps:read");
	assert.equal(toolScope(tool("get_app_move")), "apps:read");
	assert.equal(toolScope(tool("list_database_moves")), "databases:read");
	assert.equal(toolScope(tool("get_database_move")), "databases:read");
});

test("list_app_moves lê a rota do app com limit", async () => {
	const { fetch, calls } = stubFetch({ body: { response: [move] } });
	const parsed = parseResult(await tool("list_app_moves").handler({ id: "a1", limit: 3 }, new VertraClient("k", { fetch }))) as unknown[];
	const url = new URL(calls[0]?.url ?? "");
	assert.equal(calls[0]?.method ?? "GET", "GET");
	assert.equal(url.pathname, "/v1/apps/a1/moves");
	assert.equal(url.searchParams.get("limit"), "3");
	assert.equal(parsed.length, 1);
});

test("get_database_move lê a rota do banco e repassa 404 MOVE_NOT_FOUND", async () => {
	const { fetch, calls } = stubFetch({ status: 404, body: { code: "MOVE_NOT_FOUND" } });
	const result = await tool("get_database_move").handler({ id: "d1", move_id: "m9" }, new VertraClient("k", { fetch }));
	assert.equal(new URL(calls[0]?.url ?? "").pathname, "/v1/databases/d1/moves/m9");
	assert.equal(result.isError, true);
	assert.equal((parseResult(result) as { code: string }).code, "MOVE_NOT_FOUND");
});

test("get_app_move e list_database_moves usam as rotas certas", async () => {
	const a = stubFetch({ body: { response: move } });
	await tool("get_app_move").handler({ id: "a1", move_id: "m1" }, new VertraClient("k", { fetch: a.fetch }));
	assert.equal(new URL(a.calls[0]?.url ?? "").pathname, "/v1/apps/a1/moves/m1");
	const d = stubFetch({ body: { response: [] } });
	await tool("list_database_moves").handler({ id: "d1" }, new VertraClient("k", { fetch: d.fetch }));
	assert.equal(new URL(d.calls[0]?.url ?? "").pathname, "/v1/databases/d1/moves");
});

test("status de app e banco mencionam move_job_id", () => {
	assert.match(tool("get_app_status").description, /move_job_id/);
	assert.match(tool("get_database_status").description, /move_job_id/);
});
