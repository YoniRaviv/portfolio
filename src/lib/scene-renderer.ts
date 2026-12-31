import fragment from '@/components/guides/scenes.frag?raw';
import { sceneDefines, type SceneId } from '@/components/guides/scenes';

const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}';

// FXAA: blurs along edges only. The raymarcher has no anti-aliasing of its own.
const SMOOTH = `precision mediump float;
uniform sampler2D I;uniform vec2 R;
float l(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec3 s(vec2 p){return texture2D(I,p/R).rgb;}
void main(){
  vec2 p=gl_FragCoord.xy;vec3 m=s(p);
  float a=l(s(p+vec2(-1,-1))),b=l(s(p+vec2(1,-1))),c=l(s(p+vec2(-1,1))),d=l(s(p+vec2(1,1))),e=l(m);
  float lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));
  if(hi-lo<max(.03,hi*.1)){gl_FragColor=vec4(m,1.);return;}
  vec2 v=vec2(c+d-a-b,a+c-b-d);
  v=clamp(v/(min(abs(v.x),abs(v.y))+max((a+b+c+d)*.03125,.0078)),-8.,8.);
  vec3 x=.5*(s(p+v*(1./3.-.5))+s(p+v*(2./3.-.5)));
  vec3 y=x*.5+.25*(s(p-v*.5)+s(p+v*.5));
  float k=l(y);gl_FragColor=vec4(k<lo||k>hi?x:y,1.);
}`;

interface Program { program: WebGLProgram; R: WebGLUniformLocation | null; T: WebGLUniformLocation | null; S: WebGLUniformLocation | null }
type Pending = { program: WebGLProgram; done?: Program };

export type SceneRenderer = NonNullable<ReturnType<typeof createSceneRenderer>>;

export function createSceneRenderer(canvas: HTMLCanvasElement, options: WebGLContextAttributes = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'high-performance', ...options });
  if (!gl) return null;
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  let programs = new Map<SceneId, Pending>();
  let smooth: { program: WebGLProgram; R: WebGLUniformLocation | null; texture: WebGLTexture; buffer: WebGLFramebuffer };

  let size = '';
  const setup = () => {
    programs = new Map();
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const program = link(SMOOTH);
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const [key, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ] as const) gl.texParameteri(gl.TEXTURE_2D, key, value);
    const buffer = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    smooth = { program, R: gl.getUniformLocation(program, 'R'), texture, buffer };
    size = '';
  };
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', setup);

  const attach = (program: WebGLProgram, type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  };

  const link = (source: string): WebGLProgram => {
    const program = gl.createProgram()!;
    attach(program, gl.VERTEX_SHADER, VERTEX);
    attach(program, gl.FRAGMENT_SHADER, source);
    gl.bindAttribLocation(program, 0, 'p');
    gl.linkProgram(program);
    return program;
  };
  setup();

  const compile = (id: SceneId): Pending => {
    let entry = programs.get(id);
    if (entry) return entry;
    entry = { program: link(sceneDefines(id) + fragment) };
    programs.set(id, entry);
    return entry;
  };

  return {
    /** Starts compiling in the background. True once drawing won't block the page. */
    ready(id: SceneId): boolean {
      if (gl.isContextLost()) return false;
      const { program, done } = compile(id);
      return !!done || !parallel || gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR);
    },
    /** cut: 0 draws the effect everywhere, 1 nowhere. */
    draw(id: SceneId, time: number, cut: number, width: number, height: number): void {
      if (gl.isContextLost()) return;
      const entry = compile(id);
      if (!entry.done) {
        const { program } = entry;
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`Scene "${id}" failed: ${gl.getProgramInfoLog(program)}`);
        entry.done = {
          program,
          R: gl.getUniformLocation(program, 'R'),
          T: gl.getUniformLocation(program, 'T'),
          S: gl.getUniformLocation(program, 'S'),
        };
      }
      if (size !== `${width}x${height}`) {
        size = `${width}x${height}`;
        canvas.width = width;
        canvas.height = height;
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, smooth.buffer);
      gl.viewport(0, 0, width, height);
      gl.useProgram(entry.done.program);
      gl.uniform2f(entry.done.R, width, height);
      gl.uniform1f(entry.done.T, time);
      gl.uniform1f(entry.done.S, cut);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.useProgram(smooth.program);
      gl.uniform2f(smooth.R, width, height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
