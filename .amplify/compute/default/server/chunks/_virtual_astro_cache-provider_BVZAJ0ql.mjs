import crypto from "node:crypto";
import https from "node:https";
import http from "node:http";
// node_modules/.pnpm/@aws-amplifygen3+adapter-as_74c6a3d3efc4ee98e0199b4f10195fd7/node_modules/@aws-amplifygen3/adapter-astro/dist/runtime/amplify-cache-provider.js
var MAX_TAG_COUNT = 128;
var MAX_TAG_LENGTH = 256;
var AMPLIFY_CACHE_TAGS_HEADER = "x-amplify-cache-tags";
var RESET_CACHE_PATH = "/runtime/reset-cache";
var SIGNING_SERVICE = "amplifygen3";
var SIGNING_ALGORITHM = "AWS4-HMAC-SHA256";
var DEFAULT_REGION = "us-east-1";
var REQUEST_TIMEOUT_MS = 5e3;
var HEADER_CONTENT_TYPE = "content-type";
var HEADER_HOST = "host";
var HEADER_AMZ_DATE = "x-amz-date";
var HEADER_AMZ_SECURITY_TOKEN = "x-amz-security-token";
var TAG_DISALLOW_PATTERN = /[^ %a-zA-Z0-9_.:=~/+@!$&()*-]/g;
var TAG_BRACKET_PATTERN = /[[\]]/g;
var TAG_BRACKET_ENCODINGS = {
	"[": "%5B",
	"]": "%5D"
};
function encodeTagBrackets(tag) {
	return tag.replace(TAG_BRACKET_PATTERN, (char) => TAG_BRACKET_ENCODINGS[char] ?? char);
}
var LOG_PREFIX = "[amplify-cache-provider]";
var DEBUG_ENABLED = process.env.AMPLIFY_CACHE_DEBUG === "true";
var missingEnvWarned = false;
var missingUrlWarned = false;
var WARNED_TAGS_CAP = 100;
var warnedTags = /* @__PURE__ */ new Set();
var warnedTagsCapReached = false;
/**
* Production cache invalidation API endpoint for a region. Non-production
* stages use a different host; the platform injects it as AMPLIFY_API_ENDPOINT
* there, so this function is only reached when no override is set.
* Semantically identical to buildApiEndpoint in the Next.js and OpenNext
* adapters (those two are byte-synced by a drift guard; this copy is typed).
*/
function buildApiEndpoint(region) {
	return `https://amplifygen3.${region}.api.aws`;
}
/**
* Region of the cache invalidation API. The compute runs in the app's region,
* so Lambda's AWS_REGION is the region to call; it is absent only in local
* runs outside Lambda.
*/
function resolveRegion() {
	return process.env.AWS_REGION || null;
}
/**
* Resolves the cache invalidation API base URL. An explicit AMPLIFY_API_ENDPOINT
* (injected by the platform only on non-production stages) always wins; when
* absent the standard regional endpoint is built from the resolved region.
* Fails closed (callers skip invalidation, warned once) only when
* no region is available either.
*/
function resolveApiBaseUrl() {
	const override = process.env.AMPLIFY_API_ENDPOINT;
	if (override) return override;
	const region = resolveRegion();
	if (!region) {
		if (!missingUrlWarned) {
			console.warn(`${LOG_PREFIX} AMPLIFY_API_ENDPOINT is not set and AWS_REGION is not set, skipping cache invalidation`);
			missingUrlWarned = true;
		}
		return null;
	}
	return buildApiEndpoint(region);
}
/**
* Deployment identity carried in every cache invalidation request body. Read
* from the platform-injected AMPLIFY_APP_NAME / AMPLIFY_ENVIRONMENT_NAME /
* AMPLIFY_DEPLOYMENT_ID. Returns null (warning once) when any field is
* missing.
*/
function resolveDeploymentIdentity() {
	const appName = process.env.AMPLIFY_APP_NAME;
	const environmentName = process.env.AMPLIFY_ENVIRONMENT_NAME;
	const deploymentId = process.env.AMPLIFY_DEPLOYMENT_ID;
	if (appName && environmentName && deploymentId) return {
		AppName: appName,
		EnvironmentName: environmentName,
		DeploymentId: deploymentId
	};
	if (!missingEnvWarned) {
		console.warn(`${LOG_PREFIX} Missing env vars (AMPLIFY_APP_NAME, AMPLIFY_ENVIRONMENT_NAME, AMPLIFY_DEPLOYMENT_ID), skipping cache invalidation`);
		missingEnvWarned = true;
	}
	return null;
}
function identityEnvPresence() {
	return {
		AMPLIFY_APP_NAME: Boolean(process.env.AMPLIFY_APP_NAME),
		AMPLIFY_ENVIRONMENT_NAME: Boolean(process.env.AMPLIFY_ENVIRONMENT_NAME),
		AMPLIFY_DEPLOYMENT_ID: Boolean(process.env.AMPLIFY_DEPLOYMENT_ID)
	};
}
function warnDroppedTag(candidate, reason) {
	if (warnedTags.has(candidate)) return;
	if (warnedTags.size >= WARNED_TAGS_CAP) {
		if (!warnedTagsCapReached) {
			warnedTagsCapReached = true;
			console.warn(`${LOG_PREFIX} More than ${WARNED_TAGS_CAP} distinct invalid cache tags seen; suppressing further dropped-tag warnings`);
		}
		return;
	}
	warnedTags.add(candidate);
	console.warn(`${LOG_PREFIX} Dropping cache tag ${JSON.stringify(candidate)}: ${reason}`);
}
function debug(...args) {
	if (!DEBUG_ENABLED) return;
	console.log(LOG_PREFIX, (/* @__PURE__ */ new Date()).toISOString(), ...args);
}
function sanitizeTags(rawTags) {
	if (rawTags === null || rawTags === void 0) return [];
	const sources = Array.isArray(rawTags) ? rawTags : [rawTags];
	const candidates = [];
	for (const source of sources) {
		if (source === null || source === void 0) continue;
		for (const candidate of String(source).split(",")) candidates.push(candidate);
	}
	const seen = /* @__PURE__ */ new Set();
	const result = [];
	for (const rawCandidate of candidates) {
		if (!rawCandidate) continue;
		const candidate = encodeTagBrackets(rawCandidate);
		const offending = candidate.match(TAG_DISALLOW_PATTERN);
		if (offending) {
			const chars = [...new Set(offending)];
			warnDroppedTag(candidate, `disallowed character(s) ${JSON.stringify(chars.join(""))}`);
			continue;
		}
		const truncated = candidate.slice(0, 256);
		if (truncated !== truncated.trim()) {
			warnDroppedTag(candidate, "leading/trailing whitespace does not survive HTTP header transport");
			continue;
		}
		if (seen.has(truncated)) continue;
		seen.add(truncated);
		result.push(truncated);
		if (result.length >= 128) break;
	}
	return result;
}
var CACHE_CONTROL_HEADER = "Cache-Control";
var LAST_MODIFIED_HEADER = "Last-Modified";
var ETAG_HEADER = "ETag";
var PATH_TAG_PREFIX = "astro-path:";
function isNonNegativeInteger(value) {
	return typeof value === "number" && Number.isInteger(value) && value >= 0;
}
/**
* Mirrors Astro's `normalizeTags` (`astro/cache/provider-utils`): flattens a
* tag value into a string array. Inlined because that module is only available
* in the Astro 7 runtime that bundles this provider, keeping the provider a
* self-contained, runtime-agnostic module.
*/
function normalizeTags(tags) {
	if (tags === void 0 || tags === null) return [];
	return Array.isArray(tags) ? tags.slice() : [tags];
}
/**
* Mirrors Astro's `pathTag` (`astro/cache/provider-utils`): produces the
* `astro-path:{path}` tag used to support path-based invalidation through tag
* tracking.
*/
function pathTag(path) {
	return `${PATH_TAG_PREFIX}${path}`;
}
/**
* Mirrors the freshness portion of Astro's `buildCacheControlDirectives`, but
* emits the `s-maxage` form the edge cache consumes (rather than `max-age`) and
* passes `maxAge` / `swr` through verbatim — no one-year remainder and no TTL
* cap (deliberate divergence from the Nuxt adapter). Returns `undefined` when
* neither directive is present.
*/
function buildCacheControlDirective(options) {
	const directives = [];
	if (isNonNegativeInteger(options.maxAge)) directives.push(`s-maxage=${options.maxAge}`);
	if (isNonNegativeInteger(options.swr)) directives.push(`stale-while-revalidate=${options.swr}`);
	return directives.length > 0 ? directives.join(", ") : void 0;
}
/**
* Mirrors Astro's `setConditionalHeaders`: sets `Last-Modified` / `ETag` on the
* supplied Headers from the corresponding Cache_Options values when present.
*/
function setConditionalHeaders(headers, options) {
	if (options.lastModified !== void 0 && options.lastModified !== null) {
		const lastModified = options.lastModified instanceof Date ? options.lastModified.toUTCString() : String(options.lastModified);
		headers.set(LAST_MODIFIED_HEADER, lastModified);
	}
	if (options.etag !== void 0 && options.etag !== null) headers.set(ETAG_HEADER, options.etag);
}
function hmac(key, data) {
	return crypto.createHmac("sha256", key).update(data).digest();
}
function sha256(data) {
	return crypto.createHash("sha256").update(data).digest("hex");
}
function getSigningKey(secretKey, date, region, service) {
	return hmac(hmac(hmac(hmac(`AWS4${secretKey}`, date), region), service), "aws4_request");
}
function signRequest(method, url, headers, body, region, service) {
	const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
	const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
	const sessionToken = process.env.AWS_SESSION_TOKEN;
	if (!accessKeyId || !secretAccessKey) return headers;
	const amzDate = (/* @__PURE__ */ new Date()).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
	const dateStamp = amzDate.slice(0, 8);
	const parsedUrl = new URL(url);
	const canonicalUri = parsedUrl.pathname;
	const canonicalQuerystring = parsedUrl.searchParams.toString();
	const payloadHash = sha256(body || "");
	const signedHeadersList = [
		HEADER_CONTENT_TYPE,
		HEADER_HOST,
		HEADER_AMZ_DATE
	];
	if (sessionToken) signedHeadersList.push(HEADER_AMZ_SECURITY_TOKEN);
	signedHeadersList.sort();
	const headerMap = {
		[HEADER_CONTENT_TYPE]: headers["Content-Type"] || "application/json",
		[HEADER_HOST]: parsedUrl.host,
		[HEADER_AMZ_DATE]: amzDate
	};
	if (sessionToken) headerMap[HEADER_AMZ_SECURITY_TOKEN] = sessionToken;
	const canonicalHeaders = signedHeadersList.map((h) => `${h}:${headerMap[h]}\n`).join("");
	const signedHeaders = signedHeadersList.join(";");
	const canonicalRequest = [
		method,
		canonicalUri,
		canonicalQuerystring,
		canonicalHeaders,
		signedHeaders,
		payloadHash
	].join("\n");
	const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
	const stringToSign = [
		SIGNING_ALGORITHM,
		amzDate,
		credentialScope,
		sha256(canonicalRequest)
	].join("\n");
	const signingKey = getSigningKey(secretAccessKey, dateStamp, region, service);
	const authHeader = `${SIGNING_ALGORITHM} Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${crypto.createHmac("sha256", signingKey).update(stringToSign).digest("hex")}`;
	const result = {
		...headers,
		[HEADER_AMZ_DATE]: amzDate,
		Authorization: authHeader
	};
	if (sessionToken) result[HEADER_AMZ_SECURITY_TOKEN] = sessionToken;
	return result;
}
/**
* POSTs a JSON body to an Amplify data-plane endpoint, signing with SigV4 when AWS
* credentials are present. Resolves on a < 400 response; rejects on transport
* errors, timeouts, or status >= 400. Callers are expected to swallow rejection
* so cache invalidation never throws into Astro.
*/
async function postToDataPlane(apiBaseUrl, apiPath, body, apiName) {
	const endpoint = new URL(`${apiBaseUrl}${apiPath}`);
	const payload = JSON.stringify(body);
	const regionMatch = endpoint.hostname.match(/\.([a-z]{2}-[a-z]+-\d)\.(?:amazonaws\.com|api\.aws)/);
	const region = regionMatch ? regionMatch[1] : process.env.AWS_REGION || DEFAULT_REGION;
	const baseHeaders = {
		"Content-Type": "application/json",
		"Content-Length": String(Buffer.byteLength(payload))
	};
	const signedHeaders = signRequest("POST", endpoint.toString(), baseHeaders, payload, region, SIGNING_SERVICE);
	const mod = endpoint.protocol === "https:" ? https : http;
	const startedAt = Date.now();
	debug("data-plane request →", {
		api: apiName,
		method: "POST",
		url: endpoint.toString(),
		region,
		signed: Boolean(signedHeaders.Authorization),
		bodyBytes: Buffer.byteLength(payload),
		body
	});
	await new Promise((resolve, reject) => {
		const req = mod.request(endpoint, {
			method: "POST",
			headers: signedHeaders
		}, (res) => {
			let responseBody = "";
			res.on("data", (chunk) => {
				responseBody += chunk;
			});
			res.on("end", () => {
				const statusCode = res.statusCode ?? 0;
				if (statusCode >= 400) {
					debug("data-plane response failed", {
						api: apiName,
						status: statusCode,
						ms: Date.now() - startedAt,
						body: responseBody.slice(0, 500)
					});
					reject(/* @__PURE__ */ new Error(`${apiName} returned ${statusCode}: ${responseBody}`));
				} else {
					debug("data-plane response ok", {
						api: apiName,
						status: statusCode,
						ms: Date.now() - startedAt
					});
					resolve();
				}
			});
		});
		req.setTimeout(REQUEST_TIMEOUT_MS, () => {
			debug("data-plane request timed out", {
				api: apiName,
				ms: Date.now() - startedAt,
				timeoutMs: REQUEST_TIMEOUT_MS
			});
			req.destroy(/* @__PURE__ */ new Error(`${apiName} request timed out`));
		});
		req.on("error", (err) => {
			debug("data-plane transport error", {
				api: apiName,
				ms: Date.now() - startedAt,
				error: err && err.message
			});
			reject(err);
		});
		req.write(payload);
		req.end();
	});
}
function amplifyCacheProvider(config) {
	return {
		name: "amplify-cache-provider",
		setHeaders(options, request) {
			const headers = new Headers();
			const cacheControl = buildCacheControlDirective(options);
			if (cacheControl !== void 0) headers.set(CACHE_CONTROL_HEADER, cacheControl);
			setConditionalHeaders(headers, options);
			const path = new URL(request.url).pathname;
			const tags = sanitizeTags([...normalizeTags(options.tags), pathTag(path)]);
			if (tags.length > 0) headers.set(AMPLIFY_CACHE_TAGS_HEADER, tags.join(","));
			debug("setHeaders ← emitted", {
				path,
				cacheControl,
				tags
			});
			return headers;
		},
		invalidate(options) {
			return runInvalidate(config, options);
		}
	};
}
async function runInvalidate(config, options) {
	const identity = resolveDeploymentIdentity();
	if (!identity) {
		debug("invalidate() ← skip (missing env vars)", identityEnvPresence());
		return;
	}
	const hasTags = options.tags !== void 0 && options.tags !== null;
	const hasPath = typeof options.path === "string" && options.path.length > 0;
	if (!hasTags && !hasPath) {
		debug("invalidate() ← skip (neither tags nor path present)");
		return;
	}
	const apiBaseUrl = config?.apiEndpoint ?? resolveApiBaseUrl();
	if (!apiBaseUrl) return;
	const cacheTags = sanitizeTags([...normalizeTags(options.tags), ...hasPath ? [pathTag(options.path)] : []]);
	if (cacheTags.length === 0) {
		debug("invalidate() ← skip (no tags after sanitize)", {
			tags: options.tags,
			path: options.path
		});
		return;
	}
	try {
		await postToDataPlane(apiBaseUrl, RESET_CACHE_PATH, {
			...identity,
			CacheTags: cacheTags
		}, "ResetCache API");
	} catch (err) {
		console.error(`${LOG_PREFIX} invalidate() ResetCache failed:`, err);
	}
}
// \0virtual:astro:cache-provider
var _virtual_astro_cache_provider_default = amplifyCacheProvider;
export { AMPLIFY_CACHE_TAGS_HEADER, MAX_TAG_COUNT, MAX_TAG_LENGTH, RESET_CACHE_PATH, _virtual_astro_cache_provider_default as default, sanitizeTags };
