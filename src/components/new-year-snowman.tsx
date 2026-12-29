"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/urls";

const WIDTH = 480;
const HEIGHT = 556;

/** The video holds the picture on top and its transparency, as light and dark, underneath. */
const VERTEX = "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x+1.,1.-p.y)*vec2(.5,.25);gl_Position=vec4(p,0,1);}";
const FRAGMENT = `precision mediump float;varying vec2 v;uniform sampler2D t;void main(){
  float a=clamp((texture2D(t,v+vec2(0,.5)).g-.03)/.94,0.,1.);
  gl_FragColor=vec4(texture2D(t,v).rgb*a,a);
}`;

/** Returns a function that draws the video's current frame, or null where WebGL is missing. */
function painter(canvas: HTMLCanvasElement, video: HTMLVideoElement) {
  const gl = canvas.getContext("webgl");
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  return () => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/**
 * The felt snowman. A still picture first. Once the page has settled, a 7-second loop that starts in the same pose takes its
 * place: he bends down, shapes a snowball with both hands, it crumbles, he looks up and waves.
 */
export function NewYearSnowman() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const video = document.createElement("video");
    const stop = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    let frame = 0;
    let seen: IntersectionObserver | undefined;

    const load = () => {
      const paint = painter(canvas, video);
      if (!paint) return;
      video.muted = video.loop = video.playsInline = true;
      video.src = asset(`/images/seasonal/snowman-loop.${video.canPlayType('video/mp4; codecs="avc1.64001f"') ? "mp4" : "webm"}`);

      let time = -1;
      const draw = () => {
        frame = requestAnimationFrame(draw);
        if (video.readyState < 2 || video.currentTime === time) return;
        time = video.currentTime;
        paint();
        setIsPlaying(true);
      };
      // If it cannot load or play, the still picture simply stays.
      const play = (isVisible: boolean) => {
        cancelAnimationFrame(frame);
        if (!isVisible) return video.pause();
        video.play().then(() => {
          cancelAnimationFrame(frame);
          if (!stop.signal.aborted && !video.paused) draw();
        }, () => {});
      };
      let isInView = false;
      seen = new IntersectionObserver((entries) => play((isInView = Boolean(entries.at(-1)?.isIntersecting))));
      seen.observe(canvas);
      document.addEventListener("visibilitychange", () => play(isInView && !document.hidden), { signal: stop.signal });
      canvas.addEventListener("webglcontextlost", () => {
        seen?.disconnect();
        stop.abort();
        play(false);
        setIsPlaying(false);
      }, { signal: stop.signal });
    };

    const wait = () => void (timer = setTimeout(load, 2500));
    if (document.readyState === "complete") wait();
    else window.addEventListener("load", wait, { once: true, signal: stop.signal });
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      seen?.disconnect();
      stop.abort();
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, []);

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("/images/seasonal/snowman.webp")} alt="" width={WIDTH} height={HEIGHT} fetchPriority="low" className={`block h-auto w-full ${isPlaying ? "invisible" : ""}`} />
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} className={`absolute inset-0 size-full ${isPlaying ? "" : "invisible"}`} data-snowman-loop={isPlaying || undefined} />
    </>
  );
}
