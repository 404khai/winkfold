"use client";

import { ORCS_AVATARS } from "./generated/orcs.js";
import { renderSvgFromPool, resolveFromPool, toSvgDataUri, type AvatarBaseOptions, type RenderAvatarSvgOptions, type ResolvedAvatar } from "./engine.js";
import { createAvatarComponent, type AvatarProps } from "./react/avatar-renderer.js";
import { createAvatarGroupComponent, type AvatarGroupItem, type AvatarGroupProps } from "./react/avatar-group.js";
import { WinkfoldProvider, useWinkfoldConfig, type WinkfoldConfig, type WinkfoldProviderProps } from "./react/config.js";
import { PALETTES, type PaletteName } from "./palettes.js";
import type { AvatarMotion, AvatarShape, CompiledAvatar, OrcAvatarId } from "./generated/types.js";

export type OrcsAvatarProps = Omit<AvatarProps, "variant" | "reaction" | "onReaction" | "season"> & { avatar?: OrcAvatarId | (string & {}) };
export type OrcsAvatarGroupProps = Omit<AvatarGroupProps, "variant" | "season" | "names"> & {
  names: readonly (string | Omit<AvatarGroupItem, "season">)[];
};

export const OrcsAvatar = createAvatarComponent<OrcsAvatarProps>(ORCS_AVATARS, "OrcsAvatar");
export const OrcsAvatarGroup = createAvatarGroupComponent<OrcsAvatarGroupProps>(ORCS_AVATARS, OrcsAvatar as ReturnType<typeof createAvatarComponent>, "OrcsAvatarGroup");
export default OrcsAvatar;

export const resolveOrcsAvatar = (options: Pick<AvatarBaseOptions, "name" | "avatar" | "colors" | "shape" | "square" | "background"> = {}): ResolvedAvatar =>
  resolveFromPool(ORCS_AVATARS, { ...options, variant: "orcs" });

export const renderOrcsSvg = (options: Omit<RenderAvatarSvgOptions, "variant" | "reaction" | "season"> = {}): string =>
  renderSvgFromPool(ORCS_AVATARS, { ...options, variant: "orcs" });

export const renderOrcsDataUri = (options: Omit<RenderAvatarSvgOptions, "variant" | "reaction" | "season"> = {}): string =>
  toSvgDataUri(renderOrcsSvg(options));

export { ORCS_AVATARS, PALETTES, WinkfoldProvider, useWinkfoldConfig };
export type { AvatarGroupItem, AvatarMotion, AvatarShape, CompiledAvatar, OrcAvatarId, PaletteName, RenderAvatarSvgOptions, ResolvedAvatar, WinkfoldConfig, WinkfoldProviderProps };
