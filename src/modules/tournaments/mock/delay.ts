/** Mock gateway için küçük ağ gecikmesi simülasyonu. */
export const delay = (ms = 120): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));
