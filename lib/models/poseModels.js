"use strict";
/**
 * Online pose-model catalog for the light SDK.
 *
 * Defaults match the PoseTracker Front / Docs API product path:
 * MoveNet SinglePose Lightning hosted at app.posetracker.com (same URL as
 * `usePoseDetection` / tracking WebView `modelUrl`).
 *
 * BlazePose loads via CDN `@tensorflow-models/pose-detection` inside the
 * WebView (no graph `modelUrl`). Pass a TF.js `modelUrl` for any custom
 * graph model.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.POSETRACKERNET_ATTRIBUTION = exports.POSETRACKERNET_LICENSE_NOTICE = exports.POSETRACKERNET_NEEDS_API_KEY_MESSAGE = exports.POSETRACKERNET_MIN_SCORE = exports.POSETRACKERNET_KEYPOINT_COUNT = exports.POSETRACKERNET_MODEL_PATH = exports.POSETRACKERNET_LITERT_WASM_URL = exports.POSETRACKERNET_LITERT_URL = exports.POSETRACKERNET_LITERT_VERSION = exports.DEFAULT_MOVENET_LIGHTNING_URL = void 0;
exports.resolvePoseModel = resolvePoseModel;
exports.originFromModelUrl = originFromModelUrl;
exports.poseTrackerNetVariant = poseTrackerNetVariant;
exports.isPoseTrackerNetModel = isPoseTrackerNetModel;
exports.poseTrackerNetEndpoint = poseTrackerNetEndpoint;
exports.buildPoseTrackerNetRuntimeConfig = buildPoseTrackerNetRuntimeConfig;
/** Production MoveNet SinglePose Lightning topology (Front default). */
exports.DEFAULT_MOVENET_LIGHTNING_URL = 'https://app.posetracker.com/scripts/tmp_model_to_remove.json';
/**
 * Resolve which online pose model the light WebView should run.
 * Default: MoveNet SinglePose Lightning (product URL).
 */
function resolvePoseModel(options = {}) {
    const explicit = typeof options.modelUrl === 'string' && options.modelUrl.trim().length > 0
        ? options.modelUrl.trim()
        : null;
    if (explicit) {
        const alias = typeof options.model === 'string' && options.model.trim().length > 0
            ? options.model.trim()
            : 'custom';
        return { modelId: alias, kind: 'custom-graph', modelUrl: explicit };
    }
    const key = (options.model ?? 'movenet').trim().toLowerCase();
    if (key === 'movenet' || key === 'movenet-singlepose-lightning' || key === 'lightning') {
        return {
            modelId: 'movenet-singlepose-lightning',
            kind: 'movenet-graph',
            modelUrl: exports.DEFAULT_MOVENET_LIGHTNING_URL,
        };
    }
    if (key === 'blazepose') {
        return {
            modelId: 'blazepose',
            kind: 'blazepose',
            modelUrl: null,
        };
    }
    const variant = poseTrackerNetVariant(key);
    if (variant) {
        return {
            modelId: `posetrackernet-${variant}`,
            kind: 'posetrackernet',
            modelUrl: null,
            variant,
        };
    }
    return {
        modelId: key,
        kind: 'unsupported',
        modelUrl: null,
        unsupportedReason: `Unknown model "${options.model}". Use "movenet" (default), "blazepose", ` +
            '"posetrackernet" (requires an API key), or pass modelUrl.',
    };
}
/** Origin used as WebView `baseUrl` so model fetches are same-origin when possible. */
function originFromModelUrl(modelUrl) {
    try {
        const u = new URL(modelUrl);
        return `${u.protocol}//${u.host}/`;
    }
    catch {
        return 'https://app.posetracker.com/';
    }
}
/** LiteRT.js pin: loaded from the CDN at run time, only when PoseTrackerNet is selected. */
exports.POSETRACKERNET_LITERT_VERSION = '2.6.0';
exports.POSETRACKERNET_LITERT_URL = `https://cdn.jsdelivr.net/npm/@litertjs/core@${exports.POSETRACKERNET_LITERT_VERSION}/+esm`;
exports.POSETRACKERNET_LITERT_WASM_URL = `https://cdn.jsdelivr.net/npm/@litertjs/core@${exports.POSETRACKERNET_LITERT_VERSION}/wasm/`;
/** PoseTracker API route that grants the model to an API token (`POST`). */
exports.POSETRACKERNET_MODEL_PATH = '/api/sdk/pose-model';
/** Number of keypoints: the 17 COCO points of MoveNet first, then 22 more. */
exports.POSETRACKERNET_KEYPOINT_COUNT = 39;
/** A keypoint under this score is sent with a score of 0 (not shown, not used). */
exports.POSETRACKERNET_MIN_SCORE = 0.7;
/**
 * Thrown (and emitted as an `error` event, code `invalid_token`) when
 * PoseTrackerNet is selected without an API key. There is no silent fallback
 * to MoveNet and no offline / embedded mode for this model.
 */
exports.POSETRACKERNET_NEEDS_API_KEY_MESSAGE = 'PoseTrackerNet needs an API key and an internet connection; ' +
    'keypoints with the default model stay free (no API key). ' +
    'Pass your PoseTracker API key to the client (free plan included), or remove model: "posetrackernet".';
/** Licence summary. The API returns the authoritative notice with every model grant. */
exports.POSETRACKERNET_LICENSE_NOTICE = 'PoseTrackerNet © PoseTracker. Proprietary model, not open source: ' +
    'no redistribution, retraining, distillation or use in a competing SDK; commercial use requires a paid plan (Developer or above) or a written agreement from PoseTracker. ' +
    'Use subject to the PoseTrackerNet licence.';
/** Credit line to show where your app credits its parts. */
exports.POSETRACKERNET_ATTRIBUTION = 'Pose estimation by PoseTrackerNet — posetracker.com';
/** `posetrackernet` / `posetrackernet-lite` → lite, `posetrackernet-ultra` (former name `posetrackernet-full`) → ultra, else null. */
function poseTrackerNetVariant(model) {
    const key = (model ?? '').trim().toLowerCase();
    if (key === 'posetrackernet' || key === 'posetrackernet-lite')
        return 'lite';
    if (key === 'posetrackernet-ultra' || key === 'posetrackernet-full')
        return 'ultra';
    return null;
}
function isPoseTrackerNetModel(model) {
    return poseTrackerNetVariant(model) !== null;
}
/** Model-grant endpoint on the same API base as the `/api/sdk/configure` handshake. */
function poseTrackerNetEndpoint(baseUrl) {
    return `${baseUrl.replace(/\/+$/, '')}${exports.POSETRACKERNET_MODEL_PATH}`;
}
/**
 * Page config for PoseTrackerNet. Throws {@link POSETRACKERNET_NEEDS_API_KEY_MESSAGE}
 * without an API key.
 */
function buildPoseTrackerNetRuntimeConfig(variant, options) {
    const token = typeof options.apiToken === 'string' ? options.apiToken.trim() : '';
    const baseUrl = typeof options.baseUrl === 'string' ? options.baseUrl.trim() : '';
    if (!token || !baseUrl) {
        throw new Error(exports.POSETRACKERNET_NEEDS_API_KEY_MESSAGE);
    }
    return {
        variant,
        endpoint: poseTrackerNetEndpoint(baseUrl),
        token,
        litertUrl: exports.POSETRACKERNET_LITERT_URL,
        litertWasmUrl: exports.POSETRACKERNET_LITERT_WASM_URL,
    };
}
