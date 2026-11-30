"use strict";
/**
 * Online (light) pose-runtime loader.
 *
 * The npm package ships only the thin page runtime (`pose-runtime.js`).
 * TF.js + WASM backends load from a CDN; MoveNet (or a custom graph model)
 * loads from a URL on every WebView boot — same idea as the historical
 * PoseTracker Front tracking page.
 *
 * BlazePose: appends `@tensorflow-models/pose-detection` CDN after TF.js
 * (no graph `modelUrl`); the page runtime calls `createDetector`.
 *
 * PoseTrackerNet: no TF.js script at all. The page loads LiteRT.js from the
 * CDN and asks the PoseTracker API for the model with the API key.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ONLINE_POSE_DETECTION_VERSION = exports.ONLINE_TFJS_VERSION = void 0;
exports.defaultOnlineRuntimeUrls = defaultOnlineRuntimeUrls;
exports.defaultPoseDetectionCdnUrl = defaultPoseDetectionCdnUrl;
exports.getOnlineRuntimeParts = getOnlineRuntimeParts;
exports.getOnlineRuntimeVersion = getOnlineRuntimeVersion;
const poseRuntimeSource_1 = require("./poseRuntimeSource");
const poseModels_1 = require("../../models/poseModels");
/** TF.js version pinned for CDN scripts (matches offline SDK build). */
exports.ONLINE_TFJS_VERSION = '4.22.0';
/** pose-detection UMD pin (BlazePose). */
exports.ONLINE_POSE_DETECTION_VERSION = '2.1.3';
const JSDELIVR = 'https://cdn.jsdelivr.net/npm';
function defaultOnlineRuntimeUrls(cdnBase = JSDELIVR, tfjsVersion = exports.ONLINE_TFJS_VERSION) {
    const base = cdnBase.replace(/\/$/, '');
    return {
        tfjsScriptUrls: [
            `${base}/@tensorflow/tfjs-core@${tfjsVersion}/dist/tf-core.min.js`,
            `${base}/@tensorflow/tfjs-converter@${tfjsVersion}/dist/tf-converter.min.js`,
            `${base}/@tensorflow/tfjs-backend-webgl@${tfjsVersion}/dist/tf-backend-webgl.min.js`,
            `${base}/@tensorflow/tfjs-backend-wasm@${tfjsVersion}/dist/tf-backend-wasm.min.js`,
        ],
        tfjsWasmPath: `${base}/@tensorflow/tfjs-backend-wasm@${tfjsVersion}/dist/`,
    };
}
function defaultPoseDetectionCdnUrl(cdnBase = JSDELIVR, version = exports.ONLINE_POSE_DETECTION_VERSION) {
    const base = cdnBase.replace(/\/$/, '');
    return `${base}/@tensorflow-models/pose-detection@${version}/dist/pose-detection.min.js`;
}
/**
 * Build the online runtime descriptor used by {@link buildPoseHtml}.
 * Throws when the selected model cannot be loaded.
 */
function getOnlineRuntimeParts(options = {}) {
    const resolved = (0, poseModels_1.resolvePoseModel)({
        model: options.model,
        modelUrl: options.modelUrl,
    });
    if (resolved.kind === 'unsupported') {
        throw new Error(resolved.unsupportedReason ?? `Model "${resolved.modelId}" is unavailable.`);
    }
    if (resolved.kind === 'posetrackernet') {
        // Throws the "needs an API key" error before anything is injected.
        const poseTrackerNet = (0, poseModels_1.buildPoseTrackerNetRuntimeConfig)(resolved.variant ?? 'lite', {
            apiToken: options.apiToken,
            baseUrl: options.baseUrl,
        });
        return {
            version: poseRuntimeSource_1.POSE_RUNTIME_VERSION,
            delivery: 'online',
            modelId: resolved.modelId,
            modelUrl: null,
            modelKind: 'posetrackernet',
            // No TF.js: PoseTrackerNet runs on LiteRT.js, imported by the page runtime.
            tfjsScriptUrls: [],
            tfjsWasmPath: defaultOnlineRuntimeUrls(options.tfjsCdnBase, options.tfjsVersion).tfjsWasmPath,
            runtimeJs: poseRuntimeSource_1.POSE_RUNTIME_JS,
            poseTrackerNet,
        };
    }
    if (resolved.kind !== 'blazepose' && !resolved.modelUrl) {
        throw new Error(resolved.unsupportedReason ?? `Model "${resolved.modelId}" is unavailable.`);
    }
    const urls = defaultOnlineRuntimeUrls(options.tfjsCdnBase, options.tfjsVersion);
    const scriptUrls = [...urls.tfjsScriptUrls];
    if (resolved.kind === 'blazepose') {
        scriptUrls.push(defaultPoseDetectionCdnUrl(options.tfjsCdnBase, options.poseDetectionVersion));
    }
    return {
        version: poseRuntimeSource_1.POSE_RUNTIME_VERSION,
        delivery: 'online',
        modelId: resolved.modelId,
        modelUrl: resolved.modelUrl,
        modelKind: resolved.kind,
        tfjsScriptUrls: scriptUrls,
        tfjsWasmPath: urls.tfjsWasmPath,
        runtimeJs: poseRuntimeSource_1.POSE_RUNTIME_JS,
    };
}
function getOnlineRuntimeVersion() {
    return poseRuntimeSource_1.POSE_RUNTIME_VERSION;
}
