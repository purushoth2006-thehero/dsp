import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from './hooks.js'

const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }'
const FRAG = `precision mediump float;
uniform vec2 r; uniform float t; uniform vec2 m;
void main(){
  vec2 uv = (gl_FragCoord.xy * 2.0 - r) / min(r.x, r.y);
  vec2 mm = (m * 2.0 - r) / min(r.x, r.y);
  float v = 0.0;
  for (int i = 1; i < 5; i++) {
    float fi = float(i);
    uv += 0.45 / fi * vec2(sin(fi * 2.1 * uv.y + t + mm.x), cos(fi * 1.7 * uv.x - t + mm.y));
    v += length(uv);
  }
  vec3 col = 0.5 + 0.5 * cos(vec3(0.0, 2.0, 4.0) + v * 1.3 + t * 0.5);
  gl_FragColor = vec4(col * vec3(1.0, 0.85, 0.5), 1.0);
}`

// A real WebGL fragment shader: a flowing plasma that bends toward the pointer.
export default function WebGLShader() {
  const ref = useRef(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const cv = ref.current
    const gl = cv.getContext('webgl')
    if (!gl) { setFailed(true); return undefined }
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
    const prog = gl.createProgram()
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { setFailed(true); return undefined }
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uR = gl.getUniformLocation(prog, 'r'), uT = gl.getUniformLocation(prog, 't'), uM = gl.getUniformLocation(prog, 'm')
    const mouse = { x: 0, y: 0 }
    let raf = 0, visible = true
    const reduce = prefersReducedMotion()
    const draw = (ms) => {
      raf = 0
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr)
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h }
      gl.viewport(0, 0, w, h)
      gl.uniform2f(uR, w, h); gl.uniform1f(uT, ms / 1000); gl.uniform2f(uM, mouse.x * dpr, (cv.clientHeight - mouse.y) * dpr)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (visible && !reduce) raf = requestAnimationFrame(draw)
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(draw) })
    io.observe(cv)
    const onMove = (e) => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top }
    cv.addEventListener('pointermove', onMove)
    raf = requestAnimationFrame(draw)
    return () => { if (raf) cancelAnimationFrame(raf); visible = false; io.disconnect(); cv.removeEventListener('pointermove', onMove); gl.getExtension('WEBGL_lose_context')?.loseContext() }
  }, [])
  if (failed) return <p className="lab-note">WebGL is not available on this device.</p>
  return <canvas ref={ref} className="gl-canvas" role="img" aria-label="WebGL plasma shader that follows the pointer" />
}
