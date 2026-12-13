import * as T from 'three'
import { Draft, pi, gold, lemon, ivory, amber, dark, red, plum, sand } from './draft'
import { masonry } from './materials'

export function traveler() {
  const g = new T.Group(),
    bounce = new T.Group()
  const hood = new Draft()
  // Wrapped ivory head cloth, dark face and a small silk crest.
  hood.orb(0, 1.28, 0, 0.406, 0.394, 0.38, ivory)
  hood.orb(0, 1.253, 0.198, 0.344, 0.299, 0.244, '#271a2a')
  hood.orb(0, 1.32, -0.074, 0.416, 0.438, 0.367, '#fffaf0')
  for (const sign of [-1, 1]) {
    hood.orb(sign * 0.132, 1.245, 0.426, 0.041, 0.071, 0.024, '#fff6d7')
    hood.orb(sign * 0.37, 1.128, 0.12, 0.055, 0.098, 0.043, gold)
    hood.orb(sign * 0.164, 1.539, 0.177, 0.286, 0.104, 0.216, ivory, 0, sign * 0.286, 0.16)
  }
  hood.orb(0, 1.765, -0.046, 0.161, 0.15, 0.139, ivory)
  hood.can(0, 1.666, -0.051, 0.196, 0.153, 0.058, gold)
  hood.box(0, 1.515, 0.389, 0.141, 0.141, 0.042, gold, 0, 0, pi / 4)
  hood.box(0, 1.515, 0.418, 0.079, 0.079, 0.036, red, 0, 0, pi / 4)
  hood.orb(0.197, 1.788, -0.037, 0.083, 0.266, 0.043, sand, 2, -0.448)
  const head = hood.finish(masonry)
  const cloth = new Draft()
  const scarlet = '#ce1831'
  cloth.can(0, 0.651, 0, 0.196, 0.415, 0.729, scarlet, 18)
  cloth.can(0, 0.344, 0, 0.419, 0.43, 0.062, gold, 18)
  cloth.can(0, 0.302, 0, 0.424, 0.428, 0.031, plum, 18)
  for (let i = 0; i < 14; i++)
    cloth.at(
      0,
      0.552,
      0,
      () => {
        cloth.box(0, 0, 0.349, 0.095, 0.098, 0.018, lemon, 0, -0.26, pi / 4)
        cloth.box(0, 0.122, 0.314, 0.043, 0.044, 0.022, amber, 0, -0.26, pi / 4)
        cloth.box(0, 0, 0.367, 0.046, 0.049, 0.024, plum, 0, -0.26, pi / 4)
        cloth.orb(0.084, -0.109, 0.38, 0.021, 0.026, 0.015, ivory, 1)
      },
      (i * pi) / 7,
    )
  cloth.orb(0, 0.948, 0, 0.336, 0.142, 0.308, red)
  cloth.orb(0, 0.922, 0.308, 0.082, 0.079, 0.072, lemon, 2)
  cloth.can(0, 0.796, 0, 0.263, 0.274, 0.034, gold, 16)
  for (const s of [-1, 1]) {
    cloth.orb(0.279 * s, 0.714, 0, 0.101, 0.209, 0.128, red, 0, 0.385 * s)
    cloth.orb(0.342 * s, 0.578, 0.055, 0.061, 0.074, 0.072, dark)
  }
  const cloak = cloth.finish(masonry)
  const ribbon = new Draft()
  ribbon.box(0, 0, -0.413, 0.26, 0.064, 0.887, red, 0, 0, 0)
  ribbon.box(0, 0, -0.76, 0.263, 0.072, 0.044, lemon)
  ribbon.box(0, 0, -0.828, 0.266, 0.073, 0.012, lemon)
  const scarf = ribbon.finish(masonry)
  scarf.position.set(0, 0.889, -0.19)
  bounce.add(cloak, head, scarf)
  g.add(bounce)
  const feet = [-1, 1].map((sign) => {
    const shoe = new Draft()
    shoe.orb(0, 0.032, 0.052, 0.094, 0.085, 0.131, dark)
    shoe.can(0, 0.175, 0, 0.096, 0.073, 0.249, plum)
    const leg = shoe.finish(masonry)
    leg.position.x = sign * 0.142
    g.add(leg)
    return leg
  })
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.481, 32),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.29,
      color: '#392343',
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
  shadow.rotation.x = -pi / 2
  shadow.position.y = 0.009
  g.add(shadow)
  const loop = new T.Mesh(
    new T.TorusGeometry(0.522, 0.038, 6, 40),
    new T.MeshBasicMaterial({ color: '#ffffe9' }),
  )
  loop.rotation.x = pi / 2
  loop.position.y = 0.029
  g.add(loop)
  // The movable actor has its own contact shadow. The architectural shadow map is static.
  g.traverse((o) => (o.castShadow = false))
  function animate(t: number, step: number, walking: boolean) {
    bounce.position.y = walking ? Math.abs(Math.cos(step)) * 0.075 : Math.sin(t * 3) * 0.019
    head.rotation.y = walking ? 0 : Math.sin(t * 1.42) * 0.157
    head.position.y = Math.sin(t * 3) * 0.014
    feet.forEach((l, i) => {
      const f = walking ? Math.sin(step + i * pi) : 0
      l.position.z = f * 0.203
      l.position.y = 0.066 + Math.max(0, f) * 0.108
    })
    scarf.rotation.x = (walking ? 0.09 : -0.32) + Math.sin(t * 4.62) * 0.111
    scarf.rotation.y = 0.42 + 0.148 * Math.sin(t * 3.6)
    loop.visible = !walking
    loop.scale.setScalar(1 + 0.083 * Math.sin(t * 3))
  }
  return { g, animate }
}
