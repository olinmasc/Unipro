"use client";

import {
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { cn } from "@/lib/cn";
import { getRegisteredProduct } from "../registry/product-registry";
import { type ProductModelId } from "../registry/product-types";
import {
  applyKeyboardCameraNavigation,
  CameraController,
} from "./CameraController";
import {
  type CameraCommand,
  type CameraPreset,
  type ProductConfiguration,
} from "./viewer-types";
import { CursorReactiveGroup } from "./CursorReactiveGroup";
import { ViewerCanvas, useViewerReducedMotion } from "./ViewerCanvas";
import { ViewerControls } from "./ViewerControls";
import { ViewerLighting } from "./ViewerLighting";

export interface ProductViewerProps {
  productId: ProductModelId;
  configuration?: Partial<Omit<ProductConfiguration, "productId">>;
  initialPreset?: CameraPreset;
  onToggleAnnotations?: () => void;
  className?: string;
}

/**
 * Shared Unipro 3D Product Viewer Shell.
 * Resolves any registered Phase 1 product from PRODUCT_REGISTRY and wires
 * together the studio lighting, responsive camera controller, keyboard controls,
 * reduced-motion handling, and Unipro framing chrome.
 */
export function ProductViewer({
  productId,
  configuration,
  initialPreset,
  onToggleAnnotations,
  className,
}: ProductViewerProps) {
  const entry = getRegisteredProduct(productId);
  const cameraConfig = entry.camera;
  const resolvedInitialPreset = initialPreset ?? cameraConfig.initialPreset;
  const prefersReducedMotion = useViewerReducedMotion();

  const [internalAnnotations, setInternalAnnotations] = useState(
    entry.availableAnnotations.length > 0
  );
  const supportsAnnotations = entry.availableAnnotations.length > 0;
  const annotationsVisible = supportsAnnotations
    ? (configuration?.showAnnotations ?? internalAnnotations)
    : false;

  const handleToggleAnnotations = useCallback(() => {
    if (!supportsAnnotations) return;
    if (onToggleAnnotations) {
      onToggleAnnotations();
    } else {
      setInternalAnnotations((prev) => !prev);
    }
  }, [onToggleAnnotations, supportsAnnotations]);

  const [activePreset, setActivePreset] = useState<CameraPreset | "custom">(
    resolvedInitialPreset
  );
  const [command, setCommand] = useState<CameraCommand>({
    preset: resolvedInitialPreset,
    requestId: 0,
  });

  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const applyPreset = useCallback((preset: CameraPreset) => {
    setActivePreset(preset);
    setCommand((prev) => ({
      preset,
      requestId: prev.requestId + 1,
    }));
  }, []);

  const handleReset = useCallback(() => {
    applyPreset(resolvedInitialPreset);
  }, [applyPreset, resolvedInitialPreset]);

  const handleUserInteractionStart = useCallback(() => {
    setActivePreset("custom");
  }, []);

  const handleKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      const handled = applyKeyboardCameraNavigation(
        event.key,
        controlsRef.current,
        cameraConfig,
        {
          applyPreset,
          reset: handleReset,
          markCustomView: () => setActivePreset("custom"),
        }
      );
      if (handled) {
        event.preventDefault();
      }
    },
    [applyPreset, cameraConfig, handleReset]
  );

  const resolvedConfig = useMemo<ProductConfiguration>(
    () => ({
      productId,
      diameter: configuration?.diameter ?? entry.defaultDiameter,
      materialId: configuration?.materialId ?? entry.defaultMaterialId,
      finishId: configuration?.finishId ?? entry.defaultFinishId,
      dimensions: configuration?.dimensions,
      lengthPreviewRatio: configuration?.lengthPreviewRatio,
      showAnnotations: annotationsVisible,
    }),
    [
      annotationsVisible,
      configuration?.diameter,
      configuration?.dimensions,
      configuration?.finishId,
      configuration?.lengthPreviewRatio,
      configuration?.materialId,
      entry.defaultDiameter,
      entry.defaultFinishId,
      entry.defaultMaterialId,
      productId,
    ]
  );

  const shadowKey = entry.getShadowKey(resolvedConfig);
  const ModelComponent = entry.ModelComponent;

  const headerTitle = resolvedConfig.diameter
    ? `3D Inspection · ${resolvedConfig.diameter} ${entry.viewerTitle}`
    : `3D Inspection · ${entry.viewerTitle}`;

  const ariaLabel = resolvedConfig.diameter
    ? `Interactive 3D ${entry.name.toLowerCase()} viewer configured for ${resolvedConfig.diameter}. Drag to rotate, scroll or pinch to zoom, or use arrow keys, plus and minus to zoom, and R to reset view.`
    : `Interactive 3D ${entry.name.toLowerCase()} viewer. Drag to rotate, scroll or pinch to zoom, or use arrow keys, plus and minus to zoom, and R to reset view.`;

  return (
    <div
      className={cn(
        "flex flex-col border border-border-strong bg-surface rounded-[2px] overflow-hidden",
        className
      )}
    >
      {/* Discreet Technical Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline bg-canvas px-4 py-2.5">
        <div className="inline-flex items-center gap-2">
          <span className="h-2 w-2 bg-orange shrink-0" aria-hidden="true" />
          <span className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-charcoal tabular-nums">
            {headerTitle}
          </span>
        </div>
        <span className="font-body text-[0.75rem] font-medium uppercase tracking-[0.06em] text-ink-secondary">
          {entry.disclaimerLabel}
        </span>
      </div>

      {/* Viewport Stage or Clean Unbuilt-Model Fallback */}
      {entry.modelImplemented && ModelComponent ? (
        <>
          <ViewerCanvas
            cameraConfig={cameraConfig}
            ariaLabel={ariaLabel}
            onKeyDown={handleKeyDown}
          >
            <ViewerLighting
              shadowKey={shadowKey}
              shadowY={cameraConfig.shadowY}
            />
            <CursorReactiveGroup maxPitch={0.075} maxYaw={0.12}>
              <ModelComponent configuration={resolvedConfig} />
            </CursorReactiveGroup>
            <CameraController
              key={productId}
              cameraConfig={cameraConfig}
              command={command}
              prefersReducedMotion={prefersReducedMotion}
              controlsRef={controlsRef}
              onUserInteractionStart={handleUserInteractionStart}
            />
          </ViewerCanvas>

          {/* Shared Camera Presets, Reset & Optional Dimension Toggle */}
          <ViewerControls
            activePreset={activePreset}
            onSelectPreset={applyPreset}
            onReset={handleReset}
            supportsAnnotations={supportsAnnotations}
            annotationsVisible={annotationsVisible}
            onToggleAnnotations={handleToggleAnnotations}
          />
        </>
      ) : (
        <>
          <div className="flex h-[320px] sm:h-[400px] lg:h-[480px] w-full flex-col items-center justify-center gap-2 bg-[#F7F6F2] px-6 text-center">
            <span className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-charcoal">
              {entry.name} · 3D Model Scheduled
            </span>
            <p className="max-w-md font-body text-[0.8125rem] leading-5 text-ink-secondary">
              {entry.verificationStatus}
            </p>
          </div>

          <div className="border-t border-border-hairline bg-surface px-4 py-3">
            <p className="font-body text-[0.75rem] leading-4 text-ink-secondary">
              Interactive 3D controls activate once the {entry.name.toLowerCase()} model is connected to the shared viewer engine.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
