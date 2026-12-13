import * as T from 'three'
import { valley } from './valley'
import { time } from './materials'

export class Painter {
  renderer = new T.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' })
  private gl = this.renderer.getContext() as WebGL2RenderingContext
  private info = this.gl.getExtension('WEBGL_debug_renderer_info')
  software =
    !!this.info &&
    /swiftshader|llvmpipe|software/i.test(this.gl.getParameter(this.info.UNMASKED_RENDERER_WEBGL))
  private sync: WebGLSync | null = null
  private depth = new T.DepthTexture(1, 1, T.UnsignedIntType)
  private buffer = new T.WebGLRenderTarget(1, 1, { samples: 4, depthTexture: this.depth })
  private movingBuffer = new T.WebGLRenderTarget(1, 1, { depthTexture: new T.DepthTexture(1, 1) })
  private current = this.buffer
  private post = new T.Scene()
  private lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private sky = new T.CanvasTexture(document.createElement('canvas'))
  private sun = ''
  private params = {
    t: time,
    real: { value: this.buffer.texture },
    back: { value: this.sky },
    depth: { value: this.depth },
    screen: { value: new T.Vector2() },
    near: { value: 0.1 },
    far: { value: 100 },
    persp: { value: 0 },
    drift: { value: 0 },
    skyTone: { value: new T.Vector3(1, 1, 1) },
  }
  constructor() {
    const renderer = this.renderer
    renderer.setClearColor(0x000000, 0)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFSoftShadowMap
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = true
    renderer.domElement.id = 'world'
    document.body.prepend(renderer.domElement)
    this.sky.colorSpace = T.SRGBColorSpace
    this.post.add(
      new T.Mesh(
        new T.PlaneGeometry(2, 2),
        new T.ShaderMaterial({
          uniforms: this.params,
          depthTest: false,
          depthWrite: false,
          vertexShader: `
      varying vec2 tex;
      void main(){ tex=uv; gl_Position=vec4(position.xy,0.,1.); }`,
          fragmentShader: `
      uniform sampler2D real,back,depth;
      uniform float t,near,far,persp,drift;
      uniform vec3 skyTone;
      uniform vec2 screen;
      varying vec2 tex;
      float hash(vec2 p){ vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z); }
      float distanceAt(vec2 uv){
        float z=texture2D(depth,uv).x;
        return mix(z*(far-near)+near, near*far/(far-z*(far-near)),persp);
      }
      float ao(vec2 uv,float here){
        float occlusion=0.;
        vec2 dir=vec2(.875,.48);
        for(int i=1;i<=6;i++){
          vec2 shift=dir*(.00065+.00175*float(i))*vec2(screen.y/screen.x,1.);
          float a=here-distanceAt(uv+shift),b=here-distanceAt(uv-shift);
          vec2 delta=vec2(a,b);
          vec2 term=smoothstep(.009,.12,delta)-smoothstep(.01,.22,-delta);
          term*=1.-smoothstep(.093,.63,abs(delta));
          occlusion+=max(0.,term.x+term.y);
          dir=mat2(-.737,.676,-.676,-.737)*dir;
        }
        return 1.-min(.49,occlusion*.093);
      }
      void main(){
        vec2 uv=tex;
        vec2 q=(uv-.5)*vec2(screen.x/screen.y,1.);
        float tt=t*.18;
        vec4 obj=texture2D(real,uv);
        float z=distanceAt(uv);
        vec2 backdrop=vec2((uv.x-.5)*.978+.5+drift*.009,uv.y);
        float water=(1.-smoothstep(.16,.272,uv.y))*(1.-smoothstep(.08,.265,abs(uv.x-.5)));
        backdrop.x+=water*.0034*sin(uv.y*180.+t*.66+sin(uv.x*24.+uv.y*366.+t*.72));
        vec3 bg=texture2D(back,backdrop).rgb;
        // Shifting, broken bands of sunlight from the skylight.
        float ray=(q.x+.28*(1.-uv.y)-.135)/(.9+.55*(1.-uv.y));
        float beams=pow(.5+.5*sin(ray*27.+sin(ray*72.+tt)*1.8+tt*.2),3.);
        beams+=.4*pow(.5+.5*sin(ray*94.+cos(tt*.71+ray*20.)),6.);
        float fade=(1.-smoothstep(.13,.54,abs(ray)))*smoothstep(.13,1.,uv.y);
        bg+=vec3(1.,.84,.52)*(.11+.095*beams)*fade;
        bg *= mix(skyTone.bgr,skyTone,smoothstep(.095,.7,uv.y));
        if(z<far-.1) obj.rgb*=ao(uv,z);
        vec3 col=bg*(1.-obj.a)+obj.rgb;
        col+=vec3(.083,.063,.034)*beams*fade;
        float sides=1.-smoothstep(.32,.87,abs(uv.x-.5));
        col*=.55+.45*sides;
        col*=.71+.29*(1.-smoothstep(.19,.71,abs(q.x)));
        col=mix(vec3(dot(col,vec3(.27,.63,.1))),col,1.095);
        col*=.41+.59*smoothstep(.0,.255,uv.y);
        col*=1.-.5*smoothstep(.71,1.03,uv.y)*smoothstep(.12,.37,abs(uv.x-.5));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb+=(hash(gl_FragCoord.xy)-.5)*.017;
      }`,
        }),
      ),
    )
  }
  resize(sun: string) {
    const w = innerWidth,
      h = innerHeight
    const scale = Math.min(Math.max(devicePixelRatio, 1.12), 2.35, Math.sqrt(4100000 / (w * h)))
    const W = Math.round(scale * w),
      H = Math.round(scale * h)
    if (this.sun === sun && this.buffer.width === W && this.buffer.height === H) return
    this.sun = sun
    const palettes: Record<string, number[]> = {
      '#ffcc91': [1, 0.85, 0.86],
      '#ffad89': [1.2, 0.62, 0.7],
      '#a5ffee': [0.44, 0.8, 1.06],
      '#ffc474': [0.71, 0.43, 0.94],
    }
    this.params.skyTone.value.fromArray(palettes[sun] || [1, 1, 1])
    this.renderer.setSize(W, H, false)
    this.buffer.setSize(W, H)
    this.movingBuffer.setSize(Math.round(W * 0.62), Math.round(H * 0.62))
    this.params.screen.value.set(W, H)
    // WebGL allocates immutable storage for this canvas. Replacing just its
    // image would leave the previous dimensions in place on rotation.
    this.sky.dispose()
    this.sky = new T.CanvasTexture(valley(W, H, sun))
    this.sky.colorSpace = T.SRGBColorSpace
    this.params.back.value = this.sky
  }
  ready() {
    if (!this.sync) return true
    if (this.gl.clientWaitSync(this.sync, 0, 0) === this.gl.TIMEOUT_EXPIRED) return false
    this.gl.deleteSync(this.sync)
    this.sync = null
    return true
  }
  quality(moving: boolean) {
    this.current = this.software && moving ? this.movingBuffer : this.buffer
    this.params.real.value = this.current.texture
    this.params.depth.value = this.current.depthTexture!
  }
  paint(scene: T.Scene, camera: T.PerspectiveCamera | T.OrthographicCamera, yaw: number) {
    this.params.near.value = camera.near
    this.params.far.value = camera.far
    this.params.persp.value = camera instanceof T.PerspectiveCamera ? 1 : 0
    this.params.drift.value = Math.sin(yaw)
    this.renderer.setRenderTarget(this.current)
    this.renderer.render(scene, camera)
    this.renderer.setRenderTarget(null)
    this.renderer.render(this.post, this.lens)
    if (this.software) this.sync = this.gl.fenceSync(this.gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
  }
}
