// Keep the dye on the GPU. The smaller velocity field is shared with the
// software renderer so a turn or reversal has the same motion on either path.
export function gpuPigment(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;
  const vertex = `#version 300 es
    out vec2 uv;
    void main() {
      uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
      gl_Position = vec4(uv * 2.0 - 1.0, 0, 1);
    }`;
  const bindings = new Map();
  function shader(type, source) {
    const item = gl.createShader(type);
    gl.shaderSource(item, source);
    gl.compileShader(item);
    if (!gl.getShaderParameter(item, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(item));
    return item;
  }
  function program(source) {
    const result = gl.createProgram();
    const shaders = [
      shader(gl.VERTEX_SHADER, vertex),
      shader(
        gl.FRAGMENT_SHADER,
        `#version 300 es\nprecision highp float;\nin vec2 uv; out vec4 pigment;\n${source}`,
      ),
    ];
    for (const stage of shaders) gl.attachShader(result, stage);
    gl.linkProgram(result);
    for (const stage of shaders) gl.deleteShader(stage);
    if (!gl.getProgramParameter(result, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(result));
    const uniforms = {};
    for (let i = 0; i < gl.getProgramParameter(result, gl.ACTIVE_UNIFORMS); i++) {
      const name = gl.getActiveUniform(result, i).name;
      uniforms[name] = gl.getUniformLocation(result, name);
    }
    bindings.set(result, uniforms);
    return result;
  }
  const brush = program(`
    uniform vec2 center, radius, normal;
    uniform vec3 colour, accent;
    uniform float strength;
    void main() {
      vec2 offset = (uv-center)/radius;
      float side = dot(offset, normal);
      float edge = .17 + .72 * exp(-58. * pow(abs(side-.45), 2.));
      float tint = .24 * exp(-5. * pow(abs(side+.40), 2.));
      float ink = min(.96, 2.7 * strength * exp(-1.8 * dot(offset, offset)));
      pigment = vec4(colour*edge + accent*tint, ink);
    }`);
  const transport = program(`
    uniform sampler2D previous, velocity;
    uniform float dt, fade, quantizationLoss;
    void main() {
      vec2 grid = vec2(textureSize(velocity,0));
      vec2 p = clamp(uv * (grid-1.), vec2(0), grid-1.001);
      ivec2 k = ivec2(floor(p));
      vec2 f = fract(p);
      vec2 top = mix(texelFetch(velocity,k,0).rg, texelFetch(velocity,k+ivec2(1,0),0).rg, f.x);
      vec2 bottom = mix(texelFetch(velocity,k+ivec2(0,1),0).rg, texelFetch(velocity,k+ivec2(1,1),0).rg, f.x);
      vec2 back = uv - dt * mix(top,bottom,f.y) / (grid-1.);
      pigment = vec4(max(vec3(0),texture(previous,back).rgb * fade - quantizationLoss), 1.);
    }`);
  const display = program(`
    uniform sampler2D ink;
    void main() {
      vec3 dye = texture(ink,vec2(uv.x,1.-uv.y)).rgb;
      float peak = max(dye.r,max(dye.g,dye.b));
      pigment = vec4(1.-dye/max(peak,.0001), min(1.,peak*1.38));
    }`);

  let buffers = [],
    textures = [],
    field,
    packed,
    width,
    height,
    gw,
    gh;
  function texture(w, h, internal, format, type, filter) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, null);
    return tex;
  }
  function clear() {
    for (const tex of textures) gl.deleteTexture(tex);
    for (const target of buffers) gl.deleteFramebuffer(target);
    if (field) gl.deleteTexture(field);
    textures = [];
    buffers = [];
    field = null;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
  const highPrecision = gl.getExtension('EXT_color_buffer_float');
  function resize(dw, dh, w, h) {
    clear();
    width = canvas.width = dw;
    height = canvas.height = dh;
    gw = w;
    gh = h;
    gl.viewport(0, 0, width, height);
    // Half floats preserve very faint trails. RGBA8 works on WebGL2 devices
    // without float render targets, with a small subtraction to avoid residue.
    for (let i = 0; i < 2; i++) {
      textures.push(
        texture(
          dw,
          dh,
          highPrecision ? gl.RGBA16F : gl.RGBA8,
          gl.RGBA,
          highPrecision ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
          gl.LINEAR,
        ),
      );
      const target = gl.createFramebuffer();
      buffers.push(target);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, textures[i], 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    field = texture(w, h, gl.RG32F, gl.RG, gl.FLOAT, gl.NEAREST);
    packed = new Float32Array(w * h * 2);
  }
  const triangle = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
  function stamp(x, y, rx, ry, nx, ny, colour, accent, strength) {
    const uniforms = bindings.get(brush);
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffers[0]);
    gl.useProgram(brush);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform2f(uniforms.center, x, y);
    gl.uniform2f(uniforms.radius, rx, ry);
    gl.uniform2f(uniforms.normal, nx, ny);
    gl.uniform3fv(uniforms.colour, colour);
    gl.uniform3fv(uniforms.accent, accent);
    gl.uniform1f(uniforms.strength, strength);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(
      Math.floor((x - 2 * rx) * width),
      Math.floor((y - 2 * ry) * height),
      Math.ceil(4 * rx * width) + 2,
      Math.ceil(4 * ry * height) + 2,
    );
    triangle();
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.BLEND);
  }
  function paint(u, v, dt) {
    for (let i = 0; i < u.length; i++) {
      packed[i * 2] = u[i];
      packed[i * 2 + 1] = v[i];
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, field);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gw, gh, gl.RG, gl.FLOAT, packed);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textures[0]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffers[1]);
    gl.useProgram(transport);
    const uniforms = bindings.get(transport);
    gl.uniform1i(uniforms.previous, 0);
    gl.uniform1i(uniforms.velocity, 1);
    gl.uniform1f(uniforms.dt, dt);
    gl.uniform1f(uniforms.fade, Math.exp(-0.47 * dt));
    gl.uniform1f(uniforms.quantizationLoss, highPrecision ? 0 : 0.5 / 255);
    triangle();
    buffers.reverse();
    textures.reverse();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(display);
    gl.bindTexture(gl.TEXTURE_2D, textures[0]);
    gl.uniform1i(bindings.get(display).ink, 0);
    triangle();
  }
  return { resize, stamp, paint, clear };
}
