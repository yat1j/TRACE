import { useEffect, useRef } from 'react'

/**
 * Generates a subdivided regular icosahedron (geodesic polyhedron) on the unit sphere,
 * plus clean non-overlapping 2D grid triangle targets for scroll dispersion.
 */
function buildGeodesic(subdivision, radiusScale) {
  const t = (1 + Math.sqrt(5)) / 2
  const verts = [
    [-1, t, 0],
    [1, t, 0],
    [-1, -t, 0],
    [1, -t, 0],
    [0, -1, t],
    [0, 1, t],
    [0, -1, -t],
    [0, 1, -t],
    [t, 0, -1],
    [t, 0, 1],
    [-t, 0, -1],
    [-t, 0, 1],
  ].map(([x, y, z]) => {
    const len = Math.hypot(x, y, z)
    return { x: x / len, y: y / len, z: z / len }
  })

  let faces = [
    [0, 11, 5],
    [0, 5, 1],
    [0, 1, 7],
    [0, 7, 10],
    [0, 10, 11],
    [1, 5, 9],
    [5, 11, 4],
    [11, 10, 2],
    [10, 7, 6],
    [7, 1, 8],
    [3, 9, 4],
    [3, 4, 2],
    [3, 2, 6],
    [3, 6, 8],
    [3, 8, 9],
    [4, 9, 5],
    [2, 4, 11],
    [6, 2, 10],
    [8, 6, 7],
    [9, 8, 1],
  ]

  for (let s = 1; s < subdivision; s += 1) {
    const midCache = new Map()
    const midpoint = (i1, i2) => {
      const key = i1 < i2 ? `${i1}-${i2}` : `${i2}-${i1}`
      if (midCache.has(key)) return midCache.get(key)
      const a = verts[i1]
      const b = verts[i2]
      const mx = a.x + b.x
      const my = a.y + b.y
      const mz = a.z + b.z
      const len = Math.hypot(mx, my, mz) || 1
      const idx = verts.length
      verts.push({ x: mx / len, y: my / len, z: mz / len })
      midCache.set(key, idx)
      return idx
    }

    const nextFaces = []
    for (let i = 0; i < faces.length; i += 1) {
      const [a, b, c] = faces[i]
      const ab = midpoint(a, b)
      const bc = midpoint(b, c)
      const ca = midpoint(c, a)
      nextFaces.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca])
    }
    faces = nextFaces
  }

  const edgeSet = new Set()
  const sphereEdges = []
  const addSphereEdge = (a, b) => {
    const key = a < b ? `${a}-${b}` : `${b}-${a}`
    if (edgeSet.has(key)) return
    edgeSet.add(key)
    sphereEdges.push([a, b])
  }
  for (let i = 0; i < faces.length; i += 1) {
    const [a, b, c] = faces[i]
    addSphereEdge(a, b)
    addSphereEdge(b, c)
    addSphereEdge(c, a)
  }

  // Sparse 7x6 grid mapping + clean planar triangulation (only ~54 edges, zero crisscross clutter)
  const cols = 7
  const rows = Math.ceil(verts.length / cols)
  const scaledVerts = verts.map((v, idx) => {
    const col = idx % cols
    const row = Math.floor(idx / cols)
    const jx = Math.sin(idx * 37.1) * 0.045
    const jy = Math.cos(idx * 23.7) * 0.06
    return {
      bx: v.x * radiusScale,
      by: v.y * radiusScale,
      bz: v.z * radiusScale,
      gx: col / Math.max(1, cols - 1) - 0.5 + jx,
      gy: row / Math.max(1, rows - 1) - 0.5 + jy,
    }
  })

  const gridEdges = []
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const idx = r * cols + c
      if (idx >= scaledVerts.length) continue
      if (c + 1 < cols && idx + 1 < scaledVerts.length) {
        gridEdges.push([idx, idx + 1])
      }
      if (r + 1 < rows && idx + cols < scaledVerts.length) {
        gridEdges.push([idx, idx + cols])
      }
      if (c + 1 < cols && r + 1 < rows && idx + cols + 1 < scaledVerts.length) {
        gridEdges.push([idx, idx + cols + 1])
      }
    }
  }

  return { verts: scaledVerts, sphereEdges, gridEdges }
}

/**
 * Interactive 3D geodesic sphere & sparse scroll-dispersed constellation mesh.
 * - Big round crystalline sphere with smooth diagonal coral/rose hotspots.
 * - Cursor-only local illumination: only the part of the sphere near the cursor
 *   brightens with luminous ice-blue/white geodesic facets and node flares.
 * - Scroll transitions cleanly from sphere edges -> sparse non-crossing 2D mesh.
 */
export default function HeroSphereCanvas({ stageRef }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || typeof window === 'undefined') return undefined

    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const reducedMotionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    )
    const coarsePointerQuery = window.matchMedia(
      '(hover: none) and (pointer: coarse)',
    )
    let prefersReducedMotion = reducedMotionQuery.matches
    let isTouch = coarsePointerQuery.matches

    let width = canvas.clientWidth || window.innerWidth
    let height = canvas.clientHeight || window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const goldenAngle = Math.PI * (3 - Math.sqrt(5))

    // Diagonal coral/rose surface hotspots
    const hotUR = { x: 0.64, y: -0.58, z: 0.5 }
    const hotLL = { x: -0.58, y: 0.56, z: 0.59 }

    // Dense volumetric Fibonacci particle shell (~1500 crisp dots)
    const PARTICLE_COUNT = 1500
    const particles = []
    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      const y = 1 - (i / (PARTICLE_COUNT - 1)) * 2
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = goldenAngle * i
      const shell = i % 7 === 0 ? 0.78 : i % 3 === 0 ? 0.91 : 0.99
      const jitter = 0.96 + ((i * 37) % 100) / 2200
      const rScale = shell * jitter
      const bx = Math.cos(theta) * radiusAtY * rScale
      const bz = Math.sin(theta) * radiusAtY * rScale
      const by = y * rScale

      const h1 = Math.sin(i * 12.9898) * 43758.5453
      const h2 = Math.sin(i * 78.233) * 43758.5453
      const rx = h1 - Math.floor(h1) - 0.5
      const ry = h2 - Math.floor(h2) - 0.5

      particles.push({
        bx,
        by,
        bz,
        dx: rx * 1.15,
        dy: ry * 1.15,
        size: 0.78 + ((i * 19) % 10) * 0.095,
        alpha: 0.44 + ((i * 23) % 10) * 0.055,
      })
    }

    // Frequency-2 geodesic outer cage (42 vertices -> crisp round sphere & sparse grid)
    const outerGeo = buildGeodesic(2, 1.05)

    const pointer = {
      x: -9999,
      y: -9999,
      smoothX: width * 0.5,
      smoothY: height * 0.46,
      active: 0,
      targetActive: 0,
    }
    let smoothDisperse = 0

    const syncSize = () => {
      width = canvas.clientWidth || window.innerWidth
      height = canvas.clientHeight || window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const rotatePoint = (x, y, z, rotY, rotX) => {
      const cosY = Math.cos(rotY)
      const sinY = Math.sin(rotY)
      const x1 = x * cosY - z * sinY
      const z1 = z * cosY + x * sinY
      const cosX = Math.cos(rotX)
      const sinX = Math.sin(rotX)
      const y2 = y * cosX - z1 * sinX
      const z2 = z1 * cosX + y * sinX
      return { x: x1, y: y2, z: z2 }
    }

    const readScrollProgress = () => {
      const el = stageRef?.current
      if (!el) return 0
      const rect = el.getBoundingClientRect()
      const maxScroll = Math.max(1, el.offsetHeight - window.innerHeight)
      return Math.max(0, Math.min(1, -rect.top / maxScroll))
    }

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)

    const draw = (elapsed, targetDisperse) => {
      ctx.clearRect(0, 0, width, height)

      smoothDisperse = prefersReducedMotion
        ? targetDisperse
        : smoothDisperse + (targetDisperse - smoothDisperse) * 0.14
      const disperse = smoothDisperse

      const cx = width * 0.5
      const cy = height * 0.49
      // Big prominent perfectly round sphere sized to clear header and subcopy cleanly
      const sphereRadius = Math.min(width * 0.34, height * 0.33, 252)

      const rotY = prefersReducedMotion ? 0.35 : elapsed * 0.14
      const rotX = prefersReducedMotion ? 0.2 : 0.18 + Math.sin(elapsed * 0.2) * 0.05

      const pDx = pointer.smoothX - cx
      const pDy = pointer.smoothY - cy
      const pDistCenter = Math.hypot(pDx, pDy)
      const cursorOnSphere =
        !isTouch &&
        !prefersReducedMotion &&
        disperse < 0.45 &&
        pointer.active > 0.02 &&
        pDistCenter < sphereRadius * 1.28
      const cursorStrength = cursorOnSphere
        ? pointer.active *
          (1 - disperse / 0.45) *
          Math.max(0, 1 - pDistCenter / (sphereRadius * 1.3))
        : 0

      // Ambient sphere aura + diagonal coral/rose hotspots (pure black outer canvas)
      if (disperse < 0.92) {
        const fade = 1 - disperse / 0.92
        const halo = ctx.createRadialGradient(
          cx,
          cy,
          sphereRadius * 0.08,
          cx,
          cy,
          sphereRadius * 1.32,
        )
        halo.addColorStop(0, `rgba(88, 142, 255, ${(0.18 * fade).toFixed(3)})`)
        halo.addColorStop(0.58, `rgba(116, 108, 255, ${(0.08 * fade).toFixed(3)})`)
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = halo
        ctx.beginPath()
        ctx.arc(cx, cy, sphereRadius * 1.32, 0, Math.PI * 2)
        ctx.fill()

        const urX = cx + hotUR.x * sphereRadius * 0.85
        const urY = cy + hotUR.y * sphereRadius * 0.85
        const urG = ctx.createRadialGradient(urX, urY, 0, urX, urY, sphereRadius * 0.5)
        urG.addColorStop(0, `rgba(255, 88, 92, ${(0.24 * fade).toFixed(3)})`)
        urG.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = urG
        ctx.beginPath()
        ctx.arc(urX, urY, sphereRadius * 0.5, 0, Math.PI * 2)
        ctx.fill()

        const llX = cx + hotLL.x * sphereRadius * 0.85
        const llY = cy + hotLL.y * sphereRadius * 0.85
        const llG = ctx.createRadialGradient(llX, llY, 0, llX, llY, sphereRadius * 0.56)
        llG.addColorStop(0, `rgba(255, 118, 154, ${(0.24 * fade).toFixed(3)})`)
        llG.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = llG
        ctx.beginPath()
        ctx.arc(llX, llY, sphereRadius * 0.56, 0, Math.PI * 2)
        ctx.fill()
      }

      // Project 42 geodesic vertices from sphere -> sparse 7x6 grid
      const glowRadius = sphereRadius * 0.58
      const projVerts = outerGeo.verts.map((v) => {
        const rp = rotatePoint(v.bx, v.by, v.bz, rotY, rotX)
        const sx = cx + rp.x * sphereRadius
        const sy = cy + rp.y * sphereRadius
        const gx = cx + v.gx * (width * 1.16)
        const gy = cy + v.gy * (height * 1.16)
        const x = sx + (gx - sx) * disperse
        const y = sy + (gy - sy) * disperse

        let prox = 0
        if (cursorStrength > 0.01 && rp.z > -0.1) {
          const d = Math.hypot(x - pointer.smoothX, y - pointer.smoothY)
          prox = Math.max(0, 1 - d / glowRadius) * cursorStrength
        }

        return { x, y, z: rp.z, nx: rp.x, ny: rp.y, prox }
      })

      // 1A. Sphere Geodesic Wireframe Edges (strictly fade OUT on scroll so zero clutter!)
      const sphereEdgeFade = Math.max(0, 1 - disperse * 1.6)
      if (sphereEdgeFade > 0.01) {
        ctx.lineWidth = 0.8
        for (let i = 0; i < outerGeo.sphereEdges.length; i += 1) {
          const [ia, ib] = outerGeo.sphereEdges[i]
          const a = projVerts[ia]
          const b = projVerts[ib]
          const depth = (a.z + b.z) * 0.5
          if (depth < -0.52) continue

          const baseA =
            Math.max(0.05, Math.min(0.28, (depth + 0.82) * 0.15)) * sphereEdgeFade
          const mx = (a.nx + b.nx) * 0.5
          const my = (a.ny + b.ny) * 0.5
          const warmUR = Math.max(0, mx * hotUR.x + my * hotUR.y)
          const warmLL = Math.max(0, mx * hotLL.x + my * hotLL.y)
          const warm = Math.min(1, Math.pow(Math.max(warmUR, warmLL), 2.2) * 1.5)

          const edgeGlow = Math.max(a.prox, b.prox)
          if (edgeGlow > 0.14 && depth > 0) {
            ctx.save()
            ctx.shadowBlur = 16 * edgeGlow
            ctx.shadowColor = `rgba(110, 180, 255, ${(edgeGlow * 0.95).toFixed(3)})`
            ctx.strokeStyle = `rgba(225, 242, 255, ${Math.min(0.95, baseA + edgeGlow * 0.82).toFixed(3)})`
            ctx.lineWidth = 0.9 + edgeGlow * 1.45
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
            ctx.restore()
          } else {
            ctx.strokeStyle =
              warm > 0.25
                ? `rgba(255, 132, 158, ${(baseA * (1 + warm * 0.35)).toFixed(3)})`
                : `rgba(198, 218, 250, ${baseA.toFixed(3)})`
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }

      // 1B. Dispersed Sparse Viewport Constellation Mesh (ONLY non-crossing 2D grid triangles!)
      if (disperse > 0.15) {
        const gridA = Math.max(0, (disperse - 0.15) / 0.85) * 0.14
        ctx.lineWidth = 0.75
        ctx.strokeStyle = `rgba(195, 212, 245, ${gridA.toFixed(3)})`
        for (let i = 0; i < outerGeo.gridEdges.length; i += 1) {
          const [ia, ib] = outerGeo.gridEdges[i]
          const a = projVerts[ia]
          const b = projVerts[ib]
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()
        }
      }

      // 2. Soft Local Cursor Glow + Starburst Flares ONLY where cursor goes
      if (cursorStrength > 0.02) {
        const cursorAura = ctx.createRadialGradient(
          pointer.smoothX,
          pointer.smoothY,
          0,
          pointer.smoothX,
          pointer.smoothY,
          glowRadius * 0.85,
        )
        cursorAura.addColorStop(
          0,
          `rgba(120, 185, 255, ${(0.28 * cursorStrength).toFixed(3)})`,
        )
        cursorAura.addColorStop(
          0.5,
          `rgba(90, 145, 255, ${(0.1 * cursorStrength).toFixed(3)})`,
        )
        cursorAura.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = cursorAura
        ctx.beginPath()
        ctx.arc(pointer.smoothX, pointer.smoothY, glowRadius * 0.85, 0, Math.PI * 2)
        ctx.fill()

        for (let i = 0; i < projVerts.length; i += 1) {
          const v = projVerts[i]
          if (v.z < 0.05 || v.prox < 0.2) continue
          const intensity = Math.pow(v.prox, 1.3)
          const r = 12 + intensity * 24
          const g = ctx.createRadialGradient(v.x, v.y, 0, v.x, v.y, r)
          g.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, intensity).toFixed(3)})`)
          g.addColorStop(0.28, `rgba(130, 192, 255, ${(intensity * 0.72).toFixed(3)})`)
          g.addColorStop(1, 'rgba(0, 0, 0, 0)')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(v.x, v.y, r, 0, Math.PI * 2)
          ctx.fill()

          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, intensity).toFixed(3)})`
          ctx.beginPath()
          ctx.arc(v.x, v.y, 1.4 + intensity * 1.4, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // 3. Spherical Particle Shell (glows locally under cursor without distorting round shape)
      const particleGlowR = sphereRadius * 0.45
      for (let i = 0; i < particles.length; i += 1) {
        const pt = particles[i]
        const rp = rotatePoint(pt.bx, pt.by, pt.bz, rotY, rotX)
        const sx = cx + rp.x * sphereRadius
        const sy = cy + rp.y * sphereRadius
        const gx = cx + pt.dx * width
        const gy = cy + pt.dy * height

        const px = sx + (gx - sx) * disperse
        const py = sy + (gy - sy) * disperse

        let localBoost = 0
        if (cursorStrength > 0.02 && rp.z > -0.15) {
          const dist = Math.hypot(px - pointer.smoothX, py - pointer.smoothY)
          if (dist < particleGlowR) {
            localBoost = (1 - dist / particleGlowR) * cursorStrength * 0.85
          }
        }

        const depthNorm = (rp.z + 1) * 0.5
        const sphereAlpha = pt.alpha * (0.36 + depthNorm * 0.92)
        const dispersedAlpha = pt.alpha * 0.16
        const alpha = Math.min(
          1,
          sphereAlpha * (1 - disperse) + dispersedAlpha * disperse + localBoost,
        )
        const size =
          (pt.size * (0.68 + depthNorm * 0.58) + localBoost * 0.7) *
          (1 - disperse * 0.3)

        const dotUR = Math.max(0, rp.x * hotUR.x + rp.y * hotUR.y + rp.z * hotUR.z)
        const dotLL = Math.max(0, rp.x * hotLL.x + rp.y * hotLL.y + rp.z * hotLL.z)
        let tint = '226, 236, 255'
        if (localBoost > 0.35) tint = '240, 248, 255'
        else if (dotUR > 0.72) tint = '255, 108, 98'
        else if (dotLL > 0.7) tint = '252, 134, 168'
        else if (i % 5 === 0) tint = '184, 174, 255'

        ctx.fillStyle = `rgba(${tint}, ${alpha.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(px, py, size, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    let rafId = 0
    const start = performance.now()

    const tick = (now) => {
      const elapsed = (now - start) / 1000
      pointer.active += (pointer.targetActive - pointer.active) * 0.14
      pointer.smoothX += (pointer.x - pointer.smoothX) * 0.22
      pointer.smoothY += (pointer.y - pointer.smoothY) * 0.22
      const rawScroll = readScrollProgress()
      const targetDisperse = easeOutCubic(
        Math.min(1, Math.max(0, (rawScroll - 0.04) / 0.42)),
      )
      draw(elapsed, targetDisperse)
      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        rafId = 0
      }
    }

    const handleMove = (e) => {
      if (isTouch || prefersReducedMotion) return
      const rect = canvas.getBoundingClientRect()
      const nx = e.clientX - rect.left
      const ny = e.clientY - rect.top
      if (pointer.active < 0.02) {
        pointer.smoothX = nx
        pointer.smoothY = ny
      }
      pointer.x = nx
      pointer.y = ny
      pointer.targetActive = 1
    }

    const handleLeave = () => {
      pointer.targetActive = 0
    }

    const handleResize = () => {
      syncSize()
      if (prefersReducedMotion) draw(0, 0)
    }

    const handleMedia = () => {
      prefersReducedMotion = reducedMotionQuery.matches
      isTouch = coarsePointerQuery.matches
      if (prefersReducedMotion && rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
        draw(0, 0)
      } else if (!prefersReducedMotion && !rafId) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    syncSize()
    if (prefersReducedMotion) {
      draw(0, 0)
    } else {
      rafId = window.requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', handleLeave)
    window.addEventListener('resize', handleResize, { passive: true })
    reducedMotionQuery.addEventListener('change', handleMedia)
    coarsePointerQuery.addEventListener('change', handleMedia)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', handleMove)
      document.documentElement.removeEventListener('mouseleave', handleLeave)
      window.removeEventListener('resize', handleResize)
      reducedMotionQuery.removeEventListener('change', handleMedia)
      coarsePointerQuery.removeEventListener('change', handleMedia)
    }
  }, [stageRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  )
}
