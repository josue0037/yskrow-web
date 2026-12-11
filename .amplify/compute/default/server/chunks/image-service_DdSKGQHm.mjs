import { J as NoImageMetadata, K as MissingSharp, t as isRemoteAllowed, ut as UnsupportedImageFormat, y as AstroError } from "./remote_DL8T1HfG.mjs";
import { a as resolveDefaultOutputFormat, i as detector, n as baseService, o as isESMImportedImage, r as parseQuality } from "./generic_Ds9rPtDR.mjs";
// node_modules/.pnpm/astro@7.4.14_yaml@2.9.1/node_modules/astro/dist/assets/services/sharp.js
var sharp;
var qualityTable = {
	low: 25,
	mid: 50,
	high: 80,
	max: 100
};
function resolveSharpQuality(quality) {
	if (!quality) return void 0;
	const parsedQuality = parseQuality(quality);
	if (typeof parsedQuality === "number") return parsedQuality;
	return quality in qualityTable ? qualityTable[quality] : void 0;
}
function resolveSharpEncoderOptions(transform, inputFormat, serviceConfig = {}) {
	const quality = resolveSharpQuality(transform.quality);
	if (transform.format === void 0) return quality === void 0 ? void 0 : { quality };
	switch (transform.format) {
		case "jpg":
		case "jpeg": return {
			...serviceConfig.jpeg,
			...quality === void 0 ? {} : { quality }
		};
		case "png": return {
			...serviceConfig.png,
			...quality === void 0 ? {} : { quality }
		};
		case "webp": {
			const webpOptions = {
				...serviceConfig.webp,
				...quality === void 0 ? {} : { quality }
			};
			if (inputFormat === "gif") webpOptions.loop ??= 0;
			return webpOptions;
		}
		case "avif": return {
			...serviceConfig.avif,
			...quality === void 0 ? {} : { quality }
		};
		default: return quality === void 0 ? void 0 : { quality };
	}
}
async function loadSharp() {
	let sharpImport;
	try {
		sharpImport = (await import("./dist_BmWdOFz0.mjs")).default;
	} catch (cause) {
		throw new AstroError(MissingSharp, { cause });
	}
	sharpImport.cache(false);
	return sharpImport;
}
var fitMap = {
	fill: "fill",
	contain: "inside",
	cover: "cover",
	none: "outside",
	"scale-down": "inside",
	outside: "outside",
	inside: "inside"
};
var sharpService = {
	validateOptions: baseService.validateOptions,
	getURL: baseService.getURL,
	parseURL: baseService.parseURL,
	getHTMLAttributes: baseService.getHTMLAttributes,
	getSrcSet: baseService.getSrcSet,
	getRemoteSize: baseService.getRemoteSize,
	async transform(inputBuffer, transformOptions, config, logger) {
		if (!sharp) sharp = await loadSharp();
		const transform = transformOptions;
		const kernel = config.service.config.kernel;
		const bufferFormat = detector(inputBuffer);
		const outputFormat = transform.format ?? resolveDefaultOutputFormat(bufferFormat);
		if (outputFormat === "svg") {
			if (bufferFormat && bufferFormat !== "svg") {
				logger.warn(`Astro expected an SVG for "${transform.src}" but the source is ${bufferFormat}. Passing it through as ${bufferFormat} instead.`);
				return {
					data: inputBuffer,
					format: bufferFormat
				};
			}
			return {
				data: inputBuffer,
				format: "svg"
			};
		}
		if (!bufferFormat) throw new AstroError({
			...NoImageMetadata,
			message: NoImageMetadata.message(transform.src)
		});
		if (bufferFormat === "svg" && !config.dangerouslyProcessSVG) throw new AstroError({
			...UnsupportedImageFormat,
			message: `SVG image processing is disabled, but the source for "${transform.src}" is an SVG. Pass it through unchanged by setting \`format="svg"\` on the component, or set \`image.dangerouslyProcessSVG: true\` to rasterize SVG sources.`
		});
		const result = sharp(inputBuffer, {
			failOn: "none",
			pages: -1,
			limitInputPixels: config.service.config.limitInputPixels
		});
		result.rotate();
		if (transform.width && transform.height) {
			const fit = transform.fit ? fitMap[transform.fit] ?? "inside" : void 0;
			result.resize({
				width: Math.round(transform.width),
				height: Math.round(transform.height),
				kernel,
				fit,
				position: transform.position,
				withoutEnlargement: true
			});
		} else if (transform.height && !transform.width) result.resize({
			height: Math.round(transform.height),
			withoutEnlargement: true,
			kernel
		});
		else if (transform.width) result.resize({
			width: Math.round(transform.width),
			withoutEnlargement: true,
			kernel
		});
		if (transform.background) result.flatten({ background: transform.background });
		const encoderOptions = resolveSharpEncoderOptions({
			format: outputFormat,
			quality: transform.quality
		}, bufferFormat, config.service.config);
		if (outputFormat === "webp") result.webp(encoderOptions);
		else if (outputFormat === "png") result.png(encoderOptions);
		else if (outputFormat === "avif") result.avif(encoderOptions);
		else if (outputFormat === "jpeg" || outputFormat === "jpg") result.jpeg(encoderOptions);
		else result.toFormat(outputFormat, encoderOptions);
		let data;
		try {
			data = await result.toBuffer();
		} catch {
			logger.warn(`Astro could not optimize image "${transform.src}". Sharp doesn't support this format. The image will be used unoptimized. Consider converting to WebP or placing in the public/ folder.`);
			return {
				data: inputBuffer,
				format: bufferFormat
			};
		}
		return {
			data: "buffer" in data && data.buffer instanceof SharedArrayBuffer ? new Uint8Array(data) : data,
			format: outputFormat
		};
	}
};
// node_modules/.pnpm/@aws-amplifygen3+adapter-as_74c6a3d3efc4ee98e0199b4f10195fd7/node_modules/@aws-amplifygen3/adapter-astro/dist/image-service.js
/**
* Astro's image service, re-shaped to the query contract the image optimizer speaks.
*
* Astro's built-in service builds `/_image?href=<src>&w=&h=&q=&f=...`, while the
* optimizer requires `url` and `w`|`width` and reads the output format from `format`,
* never `f`. So an app that configures nothing deploys green and then fails every
* optimizer request. The mapping: `href` -> `url`, `f` -> `format`, `w`/`h`/`q` kept
* (each also accepted as `width`/`height`/`quality`), `fit`/`position`/`background`
* unchanged.
*
* It stays a LOCAL service — sharp's `transform` is kept — so prerendered pages are
* still optimized at build time and `astro dev` keeps serving `/_image` itself.
* Registering an external service instead would push every image, prerendered ones
* included, through the optimizer at request time.
*/
/**
* Astro spells one format differently from sharp and the optimizer, which both
* use `jpeg`. Every other Astro format name (`avif`, `webp`, `png`, `gif`) is
* already what the optimizer expects, so it is passed through untouched rather
* than filtered against a list that would silently drop a format Astro adds
* later.
*/
function toOptimizerFormat(format) {
	return format === "jpg" ? "jpeg" : format;
}
/**
* The site's base path, threaded through the service's own config by the integration
* (see image-service-setup.ts).
*
* `baseService` reads `import.meta.env.BASE_URL`, which Vite inlines inside Astro's
* own runtime. This module ships in a separate package that an SSR build
* externalizes, so that reference would survive unreplaced and resolve to "/" —
* emitting URLs the manifest's base-prefixed image route never matches.
*/
function serviceBase(imageConfig) {
	const base = imageConfig?.service?.config?.base;
	return typeof base === "string" ? base : "/";
}
function joinBase(base, route) {
	let end = base.length;
	while (end > 0 && base[end - 1] === "/") end--;
	const trimmed = base.slice(0, end);
	return trimmed === "" ? route : `${trimmed}${route}`;
}
/** The width allowlist, threaded through service config by the integration. */
function serviceSizes(imageConfig) {
	const sizes = imageConfig?.service?.config?.sizes;
	return Array.isArray(sizes) ? sizes.filter((w) => Number.isInteger(w) && w > 0) : [];
}
/**
* Rounds a requested width up onto the allowlist the optimizer enforces.
*
* Astro does not constrain the widths it asks for: `constrained` and `fixed` layouts
* request the author's literal `width` and its double, so `<Image width={400} />`
* asks for 400 and 800, and the optimizer rejects any width outside its configured
* sizes — a deployment returned exactly that. Next's loader snaps onto `deviceSizes`
* for the same reason.
*
* Rounds UP, so the served image is never blurrier than asked for, and falls back to
* the largest allowed width when the request exceeds every entry.
*/
function snapWidth(requested, allowed) {
	if (allowed.length === 0) return requested;
	for (const width of allowed) if (width >= requested) return width;
	return allowed[allowed.length - 1];
}
/**
* Resolves the `src` an optimizer request should carry, or `undefined` when the
* image must not be routed through the optimizer at all.
*
* Mirrors `baseService.getURL`: an ESM-imported image contributes its emitted
* path, a remote image contributes its URL only when the app's `domains` /
* `remotePatterns` allow it, and a disallowed remote image is left alone — Astro
* renders it unoptimized, and the optimizer would refuse it anyway.
*/
function resolveOptimizerSrc(src, imageConfig) {
	if (isESMImportedImage(src)) return src.src;
	return isRemoteAllowed(src, imageConfig) ? src : void 0;
}
var amplifyImageService = {
	...sharpService,
	getURL(options, imageConfig) {
		const src = resolveOptimizerSrc(options.src, imageConfig);
		if (src === void 0) return options.src;
		if (!options.width) return src;
		const width = snapWidth(options.width, serviceSizes(imageConfig));
		const params = new URLSearchParams();
		params.append("url", src);
		params.append("w", width.toString());
		if (options.height) {
			const height = width === options.width ? options.height : Math.max(1, Math.round(options.height * width / options.width));
			params.append("h", height.toString());
		}
		if (options.quality) params.append("q", options.quality.toString());
		if (options.format) params.append("format", toOptimizerFormat(options.format));
		if (options.fit) params.append("fit", options.fit);
		if (options.position) params.append("position", options.position);
		if (options.background) params.append("background", options.background);
		let url = `${joinBase(serviceBase(imageConfig), imageConfig.endpoint.route)}?${params}`;
		const assetQueryString = imageConfig.assetQueryParams?.toString();
		if (assetQueryString) url += `&${assetQueryString}`;
		return url;
	},
	/**
	* Reads back what `getURL` wrote. Only this service produces these URLs, so it
	* parses only this shape; `href` is deliberately not accepted, since a request
	* carrying it came from neither this service nor the optimizer's contract.
	*/
	parseURL(url) {
		const params = url.searchParams;
		const src = params.get("url");
		if (src === null) return void 0;
		const width = params.get("w");
		const height = params.get("h");
		return {
			src,
			width: width === null ? void 0 : parseInt(width, 10),
			height: height === null ? void 0 : parseInt(height, 10),
			format: params.get("format") ?? void 0,
			quality: params.get("q"),
			fit: params.get("fit") ?? void 0,
			position: params.get("position") ?? void 0,
			background: params.get("background") ?? void 0
		};
	}
};
export { amplifyImageService as default };
