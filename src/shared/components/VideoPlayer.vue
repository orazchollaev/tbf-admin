<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import Hls from "hls.js";
import { resolveFileUrl } from "@/shared/api";

const props = defineProps<{ src: string | null }>();

const videoEl = ref<HTMLVideoElement | null>(null);
let hls: Hls | null = null;

function isHls(url: string) {
  return /\.m3u8(\?|$)/i.test(url);
}

function destroy() {
  if (hls) {
    hls.destroy();
    hls = null;
  }
}

function load(src: string | null) {
  destroy();
  const el = videoEl.value;
  if (!el || !src) return;

  const url = resolveFileUrl(src);

  if (isHls(url)) {
    if (Hls.isSupported()) {
      hls = new Hls();
      hls.loadSource(url);
      hls.attachMedia(el);
    } else if (el.canPlayType("application/vnd.apple.mpegurl")) {
      // Safari native HLS
      el.src = url;
    }
  } else {
    el.src = url;
  }
}

onMounted(() => load(props.src));
watch(() => props.src, load);
onBeforeUnmount(destroy);
</script>

<template>
  <video
    ref="videoEl"
    class="video-player"
    controls
    playsinline
    preload="metadata"
  />
</template>

<style scoped>
.video-player {
  width: 100%;
  max-height: 480px;
  background: #000;
  border-radius: 6px;
  display: block;
}
</style>
