import { test } from 'node:test'
import assert from 'node:assert/strict'
import { axes, levels, frame } from '../src/world.ts'
import { passages, routeTo, start, same, motion, foot } from '../src/navigation.ts'

test('272 distinct treads and six gravity directions', () => {
  const steps = levels.flatMap((l) => l.links.map((e) => frame(l, e).count))
  assert.equal(
    steps.reduce((a, b) => a + b),
    272,
  )
  const directions = new Set(levels.flatMap((l) => l.links.map((e) => e.face)))
  assert.equal(directions.size, 6)
})

for (const level of levels) {
  test(level.name + ' has reversible paths to every pelita and landing', () => {
    const landings = level.links.flatMap((r) => [
      { id: r.a, face: r.face },
      { id: r.b, face: r.face },
    ])
    for (const loc of [...landings, ...level.lamps.map(([id, face]) => ({ id, face }))]) {
      const path = routeTo(level, start, loc)
      assert.ok(same(path.at(-1)?.to ?? start, loc))
      for (const step of passages(level, loc)) {
        assert.ok(passages(level, step.to).some((s) => same(s.to, loc)))
        if (!step.link) assert.equal(axes[step.to.face].dot(axes[loc.face]), 0)
        const walk = motion(level, step)
        assert.ok(walk.sample(0).p.distanceTo(foot(level, loc)) < 0.02)
        assert.ok(walk.sample(1).p.distanceTo(foot(level, step.to)) < 0.02)
        for (let i = 0; i <= 24; i++) {
          const { up, dir, p } = walk.sample(i / 24)
          assert.ok(Math.abs(up.dot(dir)) < 1e-6)
          assert.ok(Math.abs(up.length() - 1) < 1e-6)
          assert.ok(Math.abs(dir.length() - 1) < 1e-6)
          assert.ok(Number.isFinite(p.length()))
        }
      }
    }
    for (const edge of level.links) {
      const data = frame(level, edge)
      assert.ok(data.length > 0)
      assert.ok(!data.count || Math.abs(data.rise) > 0)
    }
  })
}
