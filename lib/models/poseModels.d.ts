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
/** Production MoveNet SinglePose Lightning topology (Front default). */
export declare const DEFAULT_MOVENET_LIGHTNING_URL = "https://app.posetracker.com/scripts/tmp_model_to_remove.json";
/** Docs API / Front `model` query aliases. */
export type PoseModelAlias = 'movenet' | 'movenet-singlepose-lightning' | 'lightning' | 'blazepose' | 'posetrackernet' | 'posetrackernet-lite' | 'posetrackernet-ultra'
/** Former name of 'posetrackernet-ultra', still accepted. */
 | 'posetrackernet-full' | (string & {});
export interface ResolvePoseModelOptions {
    /**
     * Docs API `model` query parity (`movenet` default, `blazepose`, …).
     * `posetrackernet` (aliases `posetrackernet-lite`, `posetrackernet-ultra`)
     * selects PoseTrackerNet: needs an API key.
     * Ignored when {@link modelUrl} is set.
     */
    model?: PoseModelAlias;
    /** Explicit TF.js graph-model topology URL (weights resolve as siblings). */
    modelUrl?: string;
}
export type PoseModelKind = 'movenet-graph' | 'blazepose' | 'custom-graph' | 'posetrackernet' | 'unsupported';
export interface ResolvedPoseModel {
    /** Stable id reported in diagnostics / track params. */
    modelId: string;
    kind: PoseModelKind;
    /** TF.js `loadGraphModel` URL when kind is movenet-graph or custom-graph. */
    modelUrl: string | null;
    /** Human-readable reason when kind is unsupported. */
    unsupportedReason?: string;
    /** Set when kind is `posetrackernet`. */
    variant?: PoseTrackerNetVariant;
}
/**
 * Resolve which online pose model the light WebView should run.
 * Default: MoveNet SinglePose Lightning (product URL).
 */
export declare function resolvePoseModel(options?: ResolvePoseModelOptions): ResolvedPoseModel;
/** Origin used as WebView `baseUrl` so model fetches are same-origin when possible. */
export declare function originFromModelUrl(modelUrl: string): string;
/** PoseTrackerNet network size. Plain `posetrackernet` is `lite`. */
export type PoseTrackerNetVariant = 'lite' | 'ultra';
/** LiteRT.js pin: loaded from the CDN at run time, only when PoseTrackerNet is selected. */
export declare const POSETRACKERNET_LITERT_VERSION = "2.6.0";
export declare const POSETRACKERNET_LITERT_URL = "https://cdn.jsdelivr.net/npm/@litertjs/core@2.6.0/+esm";
export declare const POSETRACKERNET_LITERT_WASM_URL = "https://cdn.jsdelivr.net/npm/@litertjs/core@2.6.0/wasm/";
/** PoseTracker API route that grants the model to an API token (`POST`). */
export declare const POSETRACKERNET_MODEL_PATH = "/api/sdk/pose-model";
/** Number of keypoints: the 17 COCO points of MoveNet first, then 22 more. */
export declare const POSETRACKERNET_KEYPOINT_COUNT = 39;
/** A keypoint under this score is sent with a score of 0 (not shown, not used). */
export declare const POSETRACKERNET_MIN_SCORE = 0.7;
/**
 * Thrown (and emitted as an `error` event, code `invalid_token`) when
 * PoseTrackerNet is selected without an API key. There is no silent fallback
 * to MoveNet and no offline / embedded mode for this model.
 */
export declare const POSETRACKERNET_NEEDS_API_KEY_MESSAGE: string;
/** Licence summary. The API returns the authoritative notice with every model grant. */
export declare const POSETRACKERNET_LICENSE_NOTICE: string;
/** Credit line to show where your app credits its parts. */
export declare const POSETRACKERNET_ATTRIBUTION = "Pose estimation by PoseTrackerNet \u2014 posetracker.com";
/** What the WebView page needs to fetch and run PoseTrackerNet. Never persisted. */
export interface PoseTrackerNetRuntimeConfig {
    variant: PoseTrackerNetVariant;
    /** `<PoseTracker API base>/api/sdk/pose-model`. */
    endpoint: string;
    /** PoseTracker API key. Lives in memory only (page closure). */
    token: string;
    litertUrl: string;
    litertWasmUrl: string;
}
/** Licence and build of the model actually loaded (from the API grant). */
export interface PoseModelInfo {
    modelId: string;
    name: string;
    version: string | null;
    variant: string | null;
    precision: string | null;
    /** WebView: `webgpu` or `wasm`. Native backend: `cpu`. */
    accelerator: string | null;
    keypoints: number;
    /**
     * Which backend runs the model: `webview` (LiteRT.js in the page) or
     * `native` (the native module of a development / production build).
     */
    backend?: 'webview' | 'native';
    /** Native backend only: side of the picture given to the model, in pixels. */
    inputSize?: number;
    /** Native backend only: CPU threads the model runs on. */
    threads?: number;
    license: {
        name: string | null;
        notice: string;
        attribution: string | null;
        url: string | null;
    };
}
/** `posetrackernet` / `posetrackernet-lite` → lite, `posetrackernet-ultra` (former name `posetrackernet-full`) → ultra, else null. */
export declare function poseTrackerNetVariant(model: string | null | undefined): PoseTrackerNetVariant | null;
export declare function isPoseTrackerNetModel(model: string | null | undefined): boolean;
/** Model-grant endpoint on the same API base as the `/api/sdk/configure` handshake. */
export declare function poseTrackerNetEndpoint(baseUrl: string): string;
/**
 * Page config for PoseTrackerNet. Throws {@link POSETRACKERNET_NEEDS_API_KEY_MESSAGE}
 * without an API key.
 */
export declare function buildPoseTrackerNetRuntimeConfig(variant: PoseTrackerNetVariant, options: {
    apiToken?: string | null;
    baseUrl?: string | null;
}): PoseTrackerNetRuntimeConfig;
