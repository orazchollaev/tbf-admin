export {};

interface YMapsGeometry {
  getCoordinates(): [number, number];
  setCoordinates(coords: [number, number]): void;
}

interface YMapsEvent {
  get(key: "coords"): [number, number];
}

interface YMapsEventManager {
  add(event: string, handler: (e: YMapsEvent) => void): void;
}

interface YMapsPlacemarkOptions {
  set(key: string, value: boolean): void;
}

export interface YMapsPlacemark {
  geometry: YMapsGeometry;
  options: YMapsPlacemarkOptions;
  events: YMapsEventManager;
}

interface YMapsGeoObjects {
  add(geoObject: YMapsPlacemark): void;
}

export interface YMapsMap {
  geoObjects: YMapsGeoObjects;
  events: YMapsEventManager;
  destroy(): void;
}

interface YMapsMapConstructor {
  new (
    element: string,
    state: { center: [number, number]; zoom: number },
  ): YMapsMap;
}

interface YMapsPlacemarkConstructor {
  new (
    coords: [number, number],
    properties?: Record<string, unknown>,
    options?: Record<string, unknown>,
  ): YMapsPlacemark;
}

interface YMaps {
  ready(callback: () => void): void;
  Map: YMapsMapConstructor;
  Placemark: YMapsPlacemarkConstructor;
}

export type { YMapsEvent };

declare global {
  interface Window {
    ymaps: YMaps;
  }
}
