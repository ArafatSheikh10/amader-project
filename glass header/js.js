(() => {
const schtelbeGlassCanvas = document.getElementById("schtelbeGlassCanvas");
const schtelbeGlassImage = document.getElementById("schtelbeGlassSourceImage");
const schtelbeGlassHeader = document.querySelector(".schtelbeGlassMainNav");
const schtelbeGlassPageContent = document.querySelector(".schtelbeGlassPageContent");
const schtelbeGlassHeaderRefractionLayer = document.querySelector(".schtelbeGlassHeaderContentRefraction");
const schtelbeGlassCards = Array.from(document.querySelectorAll(".schtelbeGlassSectionCopy"));
const gl = schtelbeGlassCanvas.getContext("webgl", {
  antialias: true,
  alpha: false,
  preserveDrawingBuffer: false,
});

if (!gl) {
  document.documentElement.classList.add("schtelbeGlassNoWebgl");
  throw new Error("WebGL is not supported in this browser.");
}

const vertexSource = `
  attribute vec2 position;

  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const fragmentSource = document.getElementById("schtelbeGlassFragShader").textContent;

const schtelbeGlassCompileShader = (type, source) => {
  const shader = gl.createShader(type);

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error: ${message}`);
  }

  return shader;
};

const schtelbeGlassCreateProgram = () => {
  const vertexShader = schtelbeGlassCompileShader(gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = schtelbeGlassCompileShader(gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Program link error: ${message}`);
  }

  return program;
};

const program = schtelbeGlassCreateProgram();
gl.useProgram(program);

const quad = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, quad);
gl.bufferData(
  gl.ARRAY_BUFFER,
  new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
  gl.STATIC_DRAW
);

const positionLocation = gl.getAttribLocation(program, "position");
gl.enableVertexAttribArray(positionLocation);
gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

const uniforms = {
  resolution: gl.getUniformLocation(program, "iResolution"),
  time: gl.getUniformLocation(program, "iTime"),
  mouse: gl.getUniformLocation(program, "iMouse"),
  texture: gl.getUniformLocation(program, "iChannel0"),
  imageResolution: gl.getUniformLocation(program, "iImageResolution"),
  headerRect: gl.getUniformLocation(program, "iHeaderRect"),
  glassRects: [
    gl.getUniformLocation(program, "iGlassRect0"),
    gl.getUniformLocation(program, "iGlassRect1"),
    gl.getUniformLocation(program, "iGlassRect2"),
  ],
  scroll: gl.getUniformLocation(program, "iScroll"),
};

const texture = gl.createTexture();
let imageResolution = [1, 1];
let pixelRatio = 1;
let pointerActive = false;
let pointer = [0, 0];
let pointerTarget = [0, 0];
let schtelbeGlassReflectedScene = null;

const schtelbeGlassBuildReflectedScene = () => {
  schtelbeGlassReflectedScene = schtelbeGlassPageContent.cloneNode(true);
  schtelbeGlassReflectedScene.classList.add("schtelbeGlassHeaderContentRefractionScene");
  schtelbeGlassReflectedScene.setAttribute("aria-hidden", "true");
  schtelbeGlassReflectedScene.style.filter = 'url("#schtelbeGlassHeaderDomRefraction")';

  schtelbeGlassReflectedScene.querySelectorAll("[id]").forEach((element) => {
    element.removeAttribute("id");
  });

  schtelbeGlassHeaderRefractionLayer.append(schtelbeGlassReflectedScene);
};

const schtelbeGlassSyncReflectedScene = (headerBounds) => {
  if (!schtelbeGlassReflectedScene) {
    return;
  }

  const contentBounds = schtelbeGlassPageContent.getBoundingClientRect();

  schtelbeGlassReflectedScene.style.setProperty(
    "--schtelbeGlassRefractionSceneHeight",
    `${document.body.scrollHeight}px`
  );
  schtelbeGlassReflectedScene.style.transform = `translate3d(${
    contentBounds.left - headerBounds.left
  }px, ${contentBounds.top - headerBounds.top}px, 0)`;
};

const schtelbeGlassSetTextureParameters = () => {
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
};

const schtelbeGlassCreateFallbackTexture = () => {
  const size = 512;
  const fallbackCanvas = document.createElement("canvas");
  const ctx = fallbackCanvas.getContext("2d");

  fallbackCanvas.width = size;
  fallbackCanvas.height = size;

  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, "#09203f");
  gradient.addColorStop(0.45, "#537895");
  gradient.addColorStop(1, "#f7f1df");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
  for (let i = 0; i < 28; i += 1) {
    const x = (Math.sin(i * 19.13) * 0.5 + 0.5) * size;
    const y = (Math.cos(i * 11.71) * 0.5 + 0.5) * size;
    const radius = 18 + ((i * 37) % 90);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  return fallbackCanvas;
};

const schtelbeGlassUploadTexture = (source, width, height) => {
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  schtelbeGlassSetTextureParameters();
  imageResolution = [width, height];
};

const schtelbeGlassResize = () => {
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  const width = Math.max(1, Math.floor(window.innerWidth * pixelRatio));
  const height = Math.max(1, Math.floor(window.innerHeight * pixelRatio));

  if (schtelbeGlassCanvas.width !== width || schtelbeGlassCanvas.height !== height) {
    schtelbeGlassCanvas.width = width;
    schtelbeGlassCanvas.height = height;
  }

  if (!pointerActive) {
    pointerTarget = [width * 0.5, height * 0.5];
    pointer = pointerTarget.slice();
  }
};

const schtelbeGlassSetPointer = (event) => {
  const rect = schtelbeGlassCanvas.getBoundingClientRect();
  pointerActive = true;
  pointerTarget = [
    (event.clientX - rect.left) * pixelRatio,
    (rect.bottom - event.clientY) * pixelRatio,
  ];
};

const schtelbeGlassClearPointer = () => {
  pointerActive = false;
  pointerTarget = [schtelbeGlassCanvas.width * 0.5, schtelbeGlassCanvas.height * 0.5];
};

const schtelbeGlassLoadImageTexture = async () => {
  schtelbeGlassImage.crossOrigin = "anonymous";
  schtelbeGlassImage.decoding = "async";
  schtelbeGlassImage.src = schtelbeGlassImage.dataset.src;

  try {
    await schtelbeGlassImage.decode();
    schtelbeGlassUploadTexture(
      schtelbeGlassImage,
      schtelbeGlassImage.naturalWidth,
      schtelbeGlassImage.naturalHeight
    );
  } catch (error) {
    console.warn("Could not load the remote image; using fallback texture.", error);
  }
};

schtelbeGlassBuildReflectedScene();
schtelbeGlassUploadTexture(schtelbeGlassCreateFallbackTexture(), 512, 512);
schtelbeGlassResize();

window.addEventListener("resize", schtelbeGlassResize);
window.addEventListener("pointermove", schtelbeGlassSetPointer);
window.addEventListener("pointerdown", schtelbeGlassSetPointer);
window.addEventListener("pointercancel", schtelbeGlassClearPointer);
window.addEventListener("blur", schtelbeGlassClearPointer);

schtelbeGlassLoadImageTexture();

const startTime = performance.now();

const schtelbeGlassRender = () => {
  const elapsed = (performance.now() - startTime) / 1000;
  const headerBounds = schtelbeGlassHeader.getBoundingClientRect();

  schtelbeGlassSyncReflectedScene(headerBounds);

  pointer[0] += (pointerTarget[0] - pointer[0]) * 0.18;
  pointer[1] += (pointerTarget[1] - pointer[1]) * 0.18;

  gl.viewport(0, 0, schtelbeGlassCanvas.width, schtelbeGlassCanvas.height);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);

  gl.uniform3f(uniforms.resolution, schtelbeGlassCanvas.width, schtelbeGlassCanvas.height, 1);
  gl.uniform1f(uniforms.time, elapsed);
  gl.uniform4f(uniforms.mouse, pointer[0], pointer[1], pointerActive ? 1 : 0, 0);
  gl.uniform2f(uniforms.imageResolution, imageResolution[0], imageResolution[1]);
  gl.uniform1f(uniforms.scroll, window.scrollY * pixelRatio);
  uniforms.glassRects.forEach((uniform, index) => {
    const bounds = schtelbeGlassCards[index]?.getBoundingClientRect();

    if (!bounds) {
      gl.uniform4f(uniform, 0, 0, 0, 0);
      return;
    }

    gl.uniform4f(
      uniform,
      bounds.left * pixelRatio,
      (window.innerHeight - bounds.bottom) * pixelRatio,
      bounds.width * pixelRatio,
      bounds.height * pixelRatio
    );
  });
  gl.uniform4f(
    uniforms.headerRect,
    headerBounds.left * pixelRatio,
    (window.innerHeight - headerBounds.bottom) * pixelRatio,
    headerBounds.width * pixelRatio,
    headerBounds.height * pixelRatio
  );

  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.uniform1i(uniforms.texture, 0);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  requestAnimationFrame(schtelbeGlassRender);
};

schtelbeGlassRender();
})();
