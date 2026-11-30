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
import { type PoseModelAlias, type PoseModelKind, type PoseTrackerNetRuntimeConfig } from '../../models/poseModels';
/** TF.js version pinned for CDN scripts (matches offline SDK build). */
export declare const ONLINE_TFJS_VERSION = "4.22.0";
/** pose-detection UMD pin (BlazePose). */
export declare const ONLINE_POSE_DETECTION_VERSION = "2.1.3";
export interface OnlineRuntimeUrls {
    /** Ordered <script src> list (core → converter → webgl → wasm [→ pose-detection]). */
    tfjsScriptUrls: string[];
    /** Directory passed to `tf.wasm.setWasmPaths`. */
    tfjsWasmPath: string;
}
export interface OnlineRuntimeParts {
    version: string;
    delivery: 'online';
    modelId: string;
    /** Graph kinds only; null for BlazePose. */
    modelUrl: string | null;
    modelKind: Exclude<PoseModelKind, 'unsupported'>;
    tfjsScriptUrls: string[];
    tfjsWasmPath: string;
    /** Thin page runtime shipped in the package (~50 KB). */
    runtimeJs: string;
    /**
     * PoseTrackerNet only (API key): what the page needs to fetch the model.
     * In memory only — never written to any storage.
     */
    poseTrackerNet?: PoseTrackerNetRuntimeConfig | null;
}
export interface GetOnlineRuntimeOptions {
    model?: PoseModelAlias;
    modelUrl?: string;
    /**
     * Override jsDelivr package root, e.g.
     * `https://cdn.jsdelivr.net/npm` (default) or a mirrored host.
     */
    tfjsCdnBase?: string;
    /** Override TF.js version segment in CDN URLs. */
    tfjsVersion?: string;
    /** Override pose-detection version (BlazePose CDN). */
    poseDetectionVersion?: string;
    /** PoseTracker API key — required by `posetrackernet`, unused otherwise. */
    apiToken?: string | null;
    /** PoseTracker API base URL (same as the handshake) — used by `posetrackernet` only. */
    baseUrl?: string | null;
}
export declare function defaultOnlineRuntimeUrls(cdnBase?: string, tfjsVersion?: string): OnlineRuntimeUrls;
export declare function defaultPoseDetectionCdnUrl(cdnBase?: string, version?: string): string;
/**
 * Build the online runtime descriptor used by {@link buildPoseHtml}.
 * Throws when the selected model cannot be loaded.
 */
export declare function getOnlineRuntimeParts(options?: GetOnlineRuntimeOptions): OnlineRuntimeParts;
export declare function getOnlineRuntimeVersion(): string;
