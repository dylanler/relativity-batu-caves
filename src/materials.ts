import * as T from 'three'
import { v } from './world'

export const time = { value: 0 }
export const masonry = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.81 })
masonry.onBeforeCompile = (s) => {
  s.vertexShader =
    'attribute float gilt; varying float vGilt;\n' +
    s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGilt = gilt;')
  s.fragmentShader =
    'varying float vGilt;\n' +
    s.fragmentShader
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor -= vGilt*.55;',
      )
      .replace(
        '#include <metalnessmap_fragment>',
        '#include <metalnessmap_fragment>\nmetalnessFactor += vGilt*.29;',
      )
      .replace(
        '#include <opaque_fragment>',
        `
      // Soft cel bands modulate the physically based diffuse and gilt specular layers.
      vec3 n = inverseTransformDirection(normal,viewMatrix);
      float band = smoothstep(.12,.19,dot(n,normalize(vec3(-.4,.85,.48))));
      float edge = 1.0-max(dot(normal,normalize(vViewPosition)),0.);
      outgoingLight *= mix(vec3(.91,.93,1.),vec3(1.07,1.025,1.),band);
      outgoingLight += vec3(.055,.073,.109)*(1.-band)*diffuseColor.rgb;
      outgoingLight += (vec3(.38,.18,.016)+vec3(.8,.4,.07)*pow(edge,2.))*vGilt;
      outgoingLight += vec3(.06,.064,.079)*pow(edge,3.);
      #include <opaque_fragment>
    `,
      )
}

const waterVert = `
 varying vec2 coord;
 void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`
const noise = `
 float hash(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z); }
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
`
export const pool = new T.ShaderMaterial({
  uniforms: { t: time },
  side: T.DoubleSide,
  vertexShader: waterVert,
  fragmentShader: `
  uniform float t; varying vec2 coord;
  ${noise}
  void main(){
    vec2 uv=coord*vec2(6.,15.);
    float wave=noise(uv+vec2(.42*t,t*.8))+noise(uv*1.2-vec2(.38*t,t*.34));
    vec3 col=mix(vec3(.002,.32,.36),vec3(.05,.93,.7),wave*.86);
    col+=smoothstep(1.39,1.59,wave)*.68;
    col+=.29*smoothstep(.47,.5,max(abs(coord.x-.5),abs(coord.y-.5)));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }`,
})
export const fall = new T.ShaderMaterial({
  side: T.DoubleSide,
  transparent: true,
  depthWrite: false,
  uniforms: { t: time },
  vertexShader: waterVert,
  fragmentShader: `
  uniform float t; varying vec2 coord;
  ${noise}
  void main(){
    float x=coord.x,y=coord.y;
    float layer=noise(vec2(20.*x,y*2.+t*1.6));
    float fine=noise(vec2(82.*x,y*3.+t*2.7));
    float big=noise(vec2(8.*x,t*.26));
    vec3 col=mix(vec3(.022,.61,.64),vec3(.74,1.,.99),layer*.44+fine*.31+smoothstep(.7,.82,layer)*.4);
    col+=vec3(.2,.4,.4)*smoothstep(.96,1.,y);
    float alpha=smoothstep(.08,.59,y+big*.46-.17)*smoothstep(.0,.04,min(x,1.-x));
    gl_FragColor=vec4(col,alpha*(.38+.4*layer+.22*fine));
    #include <colorspace_fragment>
  }`,
})
export function plane(
  group: T.Object3D,
  material: T.Material,
  at: T.Vector3,
  x: T.Vector3,
  y: T.Vector3,
  w: number,
  h: number,
) {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), material)
  m.position.copy(at)
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, x.clone().cross(y)))
  group.add(m)
  return m
}

const glowMap = document.createElement('canvas')
glowMap.width = glowMap.height = 128
const ctx = glowMap.getContext('2d')!
const glow = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
glow.addColorStop(0, '#fff')
glow.addColorStop(0.15, '#ffffffa0')
glow.addColorStop(0.45, '#ffffff40')
glow.addColorStop(1, '#fff0')
ctx.fillStyle = glow
ctx.fillRect(0, 0, 128, 128)
const soft = new T.CanvasTexture(glowMap)
export function glowAt(group: T.Object3D, p: T.Vector3, size: number, c: string, opacity = 1) {
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: soft,
      blending: T.AdditiveBlending,
      depthWrite: false,
      opacity,
      color: c,
      transparent: true,
    }),
  )
  sprite.position.copy(p)
  sprite.scale.setScalar(size)
  group.add(sprite)
  return sprite
}

export function lighting(scene: T.Scene) {
  const sun = new T.DirectionalLight(0xffe8c6, 2.33)
  sun.position.set(-8, 16, 10)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 0.1, far: 50 })
  sun.shadow.normalBias = 0.026
  sun.shadow.bias = -0.00036
  sun.shadow.radius = 3
  const rim = new T.DirectionalLight(0xffe9ae, 1.19)
  rim.position.copy(v(3, 6, -8))
  const fill = new T.DirectionalLight(0xb4d6ff, 0.49)
  fill.position.copy(v(7, -3, 4))
  scene.add(sun, rim, fill, new T.HemisphereLight(0xfff9ec, 0xfec6e7, 1.3))
}

// Pinpoints gather around an unlit wick and scatter once when it catches.
export function incense(group: T.Group) {
  const geometry = new T.BufferGeometry()
  const points = new Float32Array(3 * 29)
  for (let i = 0; i < 29; i++) {
    points[i * 3] = i * 2.39996
    points[i * 3 + 1] = ((Math.sin(i * 17.3) * 43.5) % 1) * 0.5 + 0.5
    points[i * 3 + 2] = ((i * 7) % 29) / 29
  }
  geometry.setAttribute('position', new T.BufferAttribute(points, 3))
  const age = { value: -1 }
  const dust = new T.Points(
    geometry,
    new T.ShaderMaterial({
      uniforms: { age, t: time },
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader: `
      uniform float t,age;
      varying float visibility;
      void main(){
        float s=position.y;
        float a=position.x+t*1.54;
        float life=fract(position.z+t*(.4+.2*s));
        float burst=age<0.?0.:1.-smoothstep(.0,1.28,age);
        float radius=.39+s*.42-life*.21+burst*(1.-burst)*6.;
        vec3 p=vec3(radius*sin(a),.6+life*1.56+burst*.8*s,radius*cos(a));
        visibility=sin(3.14159*life)*(.58+.37*cos(7.*a))*step(s,.6+burst);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=(3.+s*5.+burst*6.);
      }`,
      fragmentShader: `
      varying float visibility;
      void main(){
        float r=length(gl_PointCoord-vec2(.5));
        float glow=.42*(1.-smoothstep(.05,.5,r))+.96*(1.-smoothstep(.0,.21,r));
        gl_FragColor=vec4(1.,.61,.087,visibility*glow);
        #include <colorspace_fragment>
      }`,
    }),
  )
  dust.frustumCulled = false
  group.add(dust)
  return age
}
