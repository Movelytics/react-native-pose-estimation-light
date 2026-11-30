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

import { POSE_RUNTIME_JS, POSE_RUNTIME_VERSION } from './poseRuntimeSource';
import {
  buildPoseTrackerNetRuntimeConfig,
  resolvePoseModel,
  type PoseModelAlias,
  type PoseModelKind,
  type PoseTrackerNetRuntimeConfig,
  type ResolvedPoseModel,
} from '../../models/poseModels';

/** TF.js version pinned for CDN scripts (matches offline SDK build). */
export const ONLINE_TFJS_VERSION = '4.22.0';

/** pose-detection UMD pin (BlazePose). */
export const ONLINE_POSE_DETECTION_VERSION = '2.1.3';

const JSDELIVR = 'https://cdn.jsdelivr.net/npm';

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

export function defaultOnlineRuntimeUrls(
  cdnBase: string = JSDELIVR,
  tfjsVersion: string = ONLINE_TFJS_VERSION,
): OnlineRuntimeUrls {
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

export function defaultPoseDetectionCdnUrl(
  cdnBase: string = JSDELIVR,
  version: string = ONLINE_POSE_DETECTION_VERSION,
): string {
  const base = cdnBase.replace(/\/$/, '');
  return `${base}/@tensorflow-models/pose-detection@${version}/dist/pose-detection.min.js`;
}

/**
 * Build the online runtime descriptor used by {@link buildPoseHtml}.
 * Throws when the selected model cannot be loaded.
 */
export function getOnlineRuntimeParts(options: GetOnlineRuntimeOptions = {}): OnlineRuntimeParts {
  const resolved: ResolvedPoseModel = resolvePoseModel({
    model: options.model,
    modelUrl: options.modelUrl,
  });
  if (resolved.kind === 'unsupported') {
    throw new Error(resolved.unsupportedReason ?? `Model "${resolved.modelId}" is unavailable.`);
  }
  if (resolved.kind === 'posetrackernet') {
    // Throws the "needs an API key" error before anything is injected.
    const poseTrackerNet = buildPoseTrackerNetRuntimeConfig(resolved.variant ?? 'lite', {
      apiToken: options.apiToken,
      baseUrl: options.baseUrl,
    });
    return {
      version: POSE_RUNTIME_VERSION,
      delivery: 'online',
      modelId: resolved.modelId,
      modelUrl: null,
      modelKind: 'posetrackernet',
      // No TF.js: PoseTrackerNet runs on LiteRT.js, imported by the page runtime.
      tfjsScriptUrls: [],
      tfjsWasmPath: defaultOnlineRuntimeUrls(options.tfjsCdnBase, options.tfjsVersion).tfjsWasmPath,
      runtimeJs: POSE_RUNTIME_JS,
      poseTrackerNet,
    };
  }
  if (resolved.kind !== 'blazepose' && !resolved.modelUrl) {
    throw new Error(resolved.unsupportedReason ?? `Model "${resolved.modelId}" is unavailable.`);
  }

  const urls = defaultOnlineRuntimeUrls(options.tfjsCdnBase, options.tfjsVersion);
  const scriptUrls = [...urls.tfjsScriptUrls];
  if (resolved.kind === 'blazepose') {
    scriptUrls.push(
      defaultPoseDetectionCdnUrl(options.tfjsCdnBase, options.poseDetectionVersion),
    );
  }

  return {
    version: POSE_RUNTIME_VERSION,
    delivery: 'online',
    modelId: resolved.modelId,
    modelUrl: resolved.modelUrl,
    modelKind: resolved.kind,
    tfjsScriptUrls: scriptUrls,
    tfjsWasmPath: urls.tfjsWasmPath,
    runtimeJs: POSE_RUNTIME_JS,
  };
}

export function getOnlineRuntimeVersion(): string {
  return POSE_RUNTIME_VERSION;
}
