import type {
  Destination,
  GridCell,
  GridDataset,
  IsochroneFeatureCollection,
  NetworkBaseCell,
  RegressionParams,
  SampleTransaction,
  TimelineDataset,
  Timeslot,
  TransitNetworkBundle,
} from "./dataProvider/types";

const ISOCHRONE_THRESHOLDS = [15, 30, 45, 60] as const;

type EdgeKind = "ride" | "board_start" | "alight_end" | "transfer_exit" | "transfer_enter" | "transfer_walk";

interface RevEdge {
  from: number;
  weight: number;
  rideMin: number;
  waitMin: number;
  transferMin: number;
  kind: EdgeKind;
  lineId: string;
}

interface ReversedGraph {
  nodeCount: number;
  stationCount: number;
  startRailOffset: number;
  endRailOffset: number;
  hubRailOffset: number;
  startBusOffset: number;
  revAdj: RevEdge[][];
}

class MinHeap {
  private nodes: number[] = [];
  private dists: number[] = [];

  get size(): number {
    return this.nodes.length;
  }

  push(node: number, dist: number): void {
    let i = this.nodes.length;
    this.nodes.push(node);
    this.dists.push(dist);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.dists[p] <= this.dists[i]) break;
      const tn = this.nodes[p];
      const td = this.dists[p];
      this.nodes[p] = this.nodes[i];
      this.dists[p] = this.dists[i];
      this.nodes[i] = tn;
      this.dists[i] = td;
      i = p;
    }
  }

  pop(): [number, number] {
    const topNode = this.nodes[0];
    const topDist = this.dists[0];
    const lastNode = this.nodes.pop()!;
    const lastDist = this.dists.pop()!;
    if (this.nodes.length > 0) {
      this.nodes[0] = lastNode;
      this.dists[0] = lastDist;
      const n = this.nodes.length;
      let i = 0;
      while (true) {
        const l = i * 2 + 1;
        const r = l + 1;
        let smallest = i;
        if (l < n && this.dists[l] < this.dists[smallest]) smallest = l;
        if (r < n && this.dists[r] < this.dists[smallest]) smallest = r;
        if (smallest === i) break;
        const tn = this.nodes[i];
        const td = this.dists[i];
        this.nodes[i] = this.nodes[smallest];
        this.dists[i] = this.dists[smallest];
        this.nodes[smallest] = tn;
        this.dists[smallest] = td;
        i = smallest;
      }
    }
    return [topNode, topDist];
  }
}

const graphCache = new WeakMap<TransitNetworkBundle, Map<number, ReversedGraph>>();

function effectiveFreqAtHourInline(fm: number, fd: number, hour: number): number {
  const h = Math.max(5, Math.min(23, Math.round(hour)));
  const m = Math.max(0.5, fm);
  const d = Math.max(0.5, fd);
  let raw = d;
  switch (h) {
    case 5:
      raw = d * 0.45;
      break;
    case 6:
      raw = d * 0.75;
      break;
    case 7:
      raw = m * 0.9;
      break;
    case 8:
      return m;
    case 9:
      raw = m * 0.85;
      break;
    case 10:
    case 11:
    case 12:
    case 13:
    case 14:
    case 15:
      return d;
    case 16:
      raw = d * 0.95 + m * 0.15;
      break;
    case 17:
      raw = m * 0.8;
      break;
    case 18:
      raw = m * 0.92;
      break;
    case 19:
      raw = m * 0.85;
      break;
    case 20:
      raw = d * 0.9;
      break;
    case 21:
      raw = d * 0.78;
      break;
    case 22:
      raw = d * 0.65;
      break;
    case 23:
      raw = d * 0.45;
      break;
    default:
      raw = d;
  }
  return Math.max(1.0, Math.round(raw * 10) / 10);
}

function landUseFromCode(code?: "r" | "c" | "i"): "residential" | "commercial" | "industrial" {
  if (code === "c") return "commercial";
  if (code === "i") return "industrial";
  return "residential";
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

function fitLogLinearOls(samples: Array<{ t_eff: number; land_price: number }>): RegressionParams {
  const valid = samples.filter((s) => s.land_price > 0 && Number.isFinite(s.t_eff));
  const n = valid.length;
  if (n < 2) {
    return { alpha: 14.0, beta: -0.025, r2: 0 };
  }

  let sumX = 0;
  let sumY = 0;
  for (let i = 0; i < n; i += 1) {
    sumX += valid[i].t_eff;
    sumY += Math.log(valid[i].land_price);
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let ssXX = 0;
  let ssXY = 0;
  let ssTot = 0;
  for (let i = 0; i < n; i += 1) {
    const dx = valid[i].t_eff - meanX;
    const dy = Math.log(valid[i].land_price) - meanY;
    ssXX += dx * dx;
    ssXY += dx * dy;
    ssTot += dy * dy;
  }

  const beta = ssXX > 0 ? ssXY / ssXX : 0;
  const alpha = meanY - beta * meanX;

  let ssRes = 0;
  for (let i = 0; i < n; i += 1) {
    const pred = alpha + beta * valid[i].t_eff;
    const err = Math.log(valid[i].land_price) - pred;
    ssRes += err * err;
  }
  const r2 = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 0;

  return {
    alpha: Number(alpha.toFixed(4)),
    beta: Number(beta.toFixed(5)),
    r2: Number(r2.toFixed(4)),
  };
}

function buildReversedGraph(network: TransitNetworkBundle, hour: number): ReversedGraph {
  const h = Math.max(5, Math.min(23, Math.round(hour)));
  let cached = graphCache.get(network);
  if (!cached) {
    cached = new Map<number, ReversedGraph>();
    graphCache.set(network, cached);
  }
  const existing = cached.get(h);
  if (existing) return existing;

  const S = network.stations.length;
  const B = network.gtfs.stops.length;
  const startRailOffset = 0;
  const endRailOffset = S;
  const hubRailOffset = 2 * S;
  let nextNode = 3 * S;

  // Allocate dense node IDs for every (stationIdx, lineIdx) pair
  const railNodeMap = new Map<number, number>();
  const lineCount = Math.max(1, network.lines.length);
  const ensureRailNode = (si: number, li: number): number => {
    const key = si * lineCount + li;
    let id = railNodeMap.get(key);
    if (id === undefined) {
      id = nextNode;
      nextNode += 1;
      railNodeMap.set(key, id);
    }
    return id;
  };

  for (let si = 0; si < S; si += 1) {
    const stLines = network.stations[si].l;
    for (let j = 0; j < stLines.length; j += 1) {
      ensureRailNode(si, stLines[j]);
    }
  }
  for (let i = 0; i < network.rail_edges.length; i += 1) {
    const [a, b, li] = network.rail_edges[i];
    ensureRailNode(a, li);
    ensureRailNode(b, li);
  }

  // Allocate GTFS start bus nodes & (stopIdx, routeIdx) nodes
  const startBusOffset = nextNode;
  nextNode += B;
  const gtfsRouteCount = Math.max(1, network.gtfs.routes.length);
  const busNodeMap = new Map<number, number>();
  const ensureBusNode = (bi: number, ri: number): number => {
    const key = bi * gtfsRouteCount + ri;
    let id = busNodeMap.get(key);
    if (id === undefined) {
      id = nextNode;
      nextNode += 1;
      busNodeMap.set(key, id);
    }
    return id;
  };

  for (let i = 0; i < network.gtfs.edges.length; i += 1) {
    const [fromB, toB, ri] = network.gtfs.edges[i];
    ensureBusNode(fromB, ri);
    ensureBusNode(toB, ri);
  }

  const revAdj: RevEdge[][] = new Array(nextNode);
  for (let i = 0; i < nextNode; i += 1) {
    revAdj[i] = [];
  }

  const addEdge = (
    from: number,
    to: number,
    weight: number,
    rideMin: number,
    waitMin: number,
    transferMin: number,
    kind: EdgeKind,
    lineId: string
  ): void => {
    revAdj[to].push({ from, weight, rideMin, waitMin, transferMin, kind, lineId });
  };

  const transferExitCost = network.transfer_walk_min + network.default_transfer_penalty_min;

  // 1. Rail ride edges (bidirectional)
  for (let i = 0; i < network.rail_edges.length; i += 1) {
    const [a, b, li, rideMin] = network.rail_edges[i];
    const lineId = network.lines[li].id;
    const na = ensureRailNode(a, li);
    const nb = ensureRailNode(b, li);
    addEdge(na, nb, rideMin, rideMin, 0, 0, "ride", lineId);
    addEdge(nb, na, rideMin, rideMin, 0, 0, "ride", lineId);
  }

  // 2. Rail boarding / alighting / transfer hub edges
  for (const [key, lnode] of railNodeMap.entries()) {
    const si = Math.floor(key / lineCount);
    const li = key % lineCount;
    const line = network.lines[li];
    const freq = Math.max(0.5, effectiveFreqAtHourInline(line.fm, line.fd, h));
    const waitMin = 30.0 / freq;
    const startNode = startRailOffset + si;
    const endNode = endRailOffset + si;
    const hubNode = hubRailOffset + si;

    addEdge(startNode, lnode, waitMin, 0, waitMin, 0, "board_start", line.id);
    addEdge(lnode, endNode, 0, 0, 0, 0, "alight_end", line.id);
    addEdge(lnode, hubNode, transferExitCost, 0, 0, transferExitCost, "transfer_exit", line.id);
    addEdge(hubNode, lnode, waitMin, 0, 0, waitMin, "transfer_enter", line.id);
  }

  // 3. Inter-station walking transfers
  for (let i = 0; i < network.walk_xfers.length; i += 1) {
    const [a, b, w] = network.walk_xfers[i];
    const ha = hubRailOffset + a;
    const hb = hubRailOffset + b;
    addEdge(ha, hb, w, 0, 0, w, "transfer_walk", "");
    addEdge(hb, ha, w, 0, 0, w, "transfer_walk", "");
  }

  // 4. GTFS bus/feeder edges (directed)
  for (let i = 0; i < network.gtfs.edges.length; i += 1) {
    const [fromB, toB, ri, rideMin] = network.gtfs.edges[i];
    const route = network.gtfs.routes[ri];
    const na = ensureBusNode(fromB, ri);
    const nb = ensureBusNode(toB, ri);
    addEdge(na, nb, rideMin, rideMin, 0, 0, "ride", route.id);
  }

  for (const [key, bnode] of busNodeMap.entries()) {
    const bi = Math.floor(key / gtfsRouteCount);
    const ri = key % gtfsRouteCount;
    const route = network.gtfs.routes[ri];
    const freq = Math.max(0.5, effectiveFreqAtHourInline(route.fm, route.fd, h));
    const waitMin = 30.0 / freq;
    const startNode = startBusOffset + bi;
    addEdge(startNode, bnode, waitMin, 0, waitMin, 0, "board_start", route.id);

    const stopInfo = network.gtfs.stops[bi];
    if (stopInfo.si !== null && stopInfo.si !== undefined) {
      const hubNode = hubRailOffset + stopInfo.si;
      addEdge(bnode, hubNode, transferExitCost, 0, 0, transferExitCost, "transfer_exit", route.id);
    }
  }

  const graph: ReversedGraph = {
    nodeCount: nextNode,
    stationCount: S,
    startRailOffset,
    endRailOffset,
    hubRailOffset,
    startBusOffset,
    revAdj,
  };
  cached.set(h, graph);
  return graph;
}

interface RouteBreakdown {
  t_wait: number;
  t_ride: number;
  t_transfer: number;
  transfer_count: number;
  used_lines: string[];
}

function reconstructRoute(
  startNode: number,
  nextNode: Int32Array,
  nextEdge: Array<RevEdge | null>
): RouteBreakdown | null {
  if (nextNode[startNode] === -1) return null;
  let tWait = 0;
  let tRide = 0;
  let tTransfer = 0;
  let transferCount = 0;
  const usedLines: string[] = [];

  let cur = startNode;
  let guard = 0;
  while (guard < 5000) {
    const edge = nextEdge[cur];
    const nxt = nextNode[cur];
    if (!edge || nxt === -1) break;
    if (edge.kind === "board_start") {
      tWait += edge.waitMin;
      if (edge.lineId && !usedLines.includes(edge.lineId)) usedLines.push(edge.lineId);
    } else if (edge.kind === "ride") {
      tRide += edge.rideMin;
      if (edge.lineId && !usedLines.includes(edge.lineId)) usedLines.push(edge.lineId);
    } else if (edge.kind === "transfer_exit") {
      tTransfer += edge.transferMin;
      transferCount += 1;
    } else if (edge.kind === "transfer_enter" || edge.kind === "transfer_walk") {
      tTransfer += edge.transferMin;
      if (edge.lineId && !usedLines.includes(edge.lineId)) usedLines.push(edge.lineId);
    }
    cur = nxt;
    guard += 1;
  }

  return {
    t_wait: round1(tWait),
    t_ride: round1(tRide),
    t_transfer: round1(tTransfer),
    transfer_count: transferCount,
    used_lines: usedLines,
  };
}

function resolveTargetStationIndices(network: TransitNetworkBundle, dest: Destination): number[] {
  const gidToIdx = new Map<string, number>();
  for (let i = 0; i < network.stations.length; i += 1) {
    gidToIdx.set(network.stations[i].gid, i);
  }

  const wantedGids = dest.gids && dest.gids.length > 0 ? dest.gids : dest.gid ? [dest.gid] : [];
  const indices: number[] = [];
  for (const gid of wantedGids) {
    const idx = gidToIdx.get(gid);
    if (idx !== undefined && !indices.includes(idx)) indices.push(idx);
  }
  if (indices.length > 0) return indices;

  // Fallback: match display name closest to dest coordinates
  let bestIdx = -1;
  let bestDist = Infinity;
  for (let i = 0; i < network.stations.length; i += 1) {
    const st = network.stations[i];
    if (st.name !== dest.name) continue;
    const d = Math.hypot(st.lat - dest.lat, st.lng - dest.lng);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  if (bestIdx >= 0) return [bestIdx];

  // Final fallback: absolute nearest station
  for (let i = 0; i < network.stations.length; i += 1) {
    const st = network.stations[i];
    const d = Math.hypot(st.lat - dest.lat, st.lng - dest.lng);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx >= 0 ? [bestIdx] : [];
}

function chaikinSmoothPts(pts: Array<[number, number]>, iterations = 2): Array<[number, number]> {
  if (pts.length < 3) return pts;
  const closed = Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 1e-6;
  let cur = closed ? pts.slice(0, -1) : pts.slice();
  for (let it = 0; it < iterations; it += 1) {
    const n = cur.length;
    if (n < 3) break;
    const nxt: Array<[number, number]> = [];
    if (!closed) nxt.push(cur[0]);
    const limit = closed ? n : n - 1;
    for (let i = 0; i < limit; i += 1) {
      const p0 = cur[i];
      const p1 = cur[(i + 1) % n];
      nxt.push([0.75 * p0[0] + 0.25 * p1[0], 0.75 * p0[1] + 0.25 * p1[1]]);
      nxt.push([0.25 * p0[0] + 0.75 * p1[0], 0.25 * p0[1] + 0.75 * p1[1]]);
    }
    if (!closed) nxt.push(cur[n - 1]);
    cur = nxt;
  }
  if (closed && cur.length > 0) cur.push(cur[0]);
  return cur;
}

const MS_EDGE_TABLE: Record<number, Array<[number, number]>> = {
  1: [[3, 0]],
  2: [[0, 1]],
  3: [[3, 1]],
  4: [[1, 2]],
  5: [[3, 2], [0, 1]],
  6: [[0, 2]],
  7: [[3, 2]],
  8: [[2, 3]],
  9: [[2, 0]],
  10: [[2, 1], [0, 3]],
  11: [[2, 1]],
  12: [[1, 3]],
  13: [[1, 0]],
  14: [[0, 3]],
};

/**
 * Build smooth topographic contour LineStrings (15, 30, 45, 60 min) client-side
 * using spatially binned IDW interpolation, 3x3 smoothing, Marching Squares, and Chaikin curves.
 */
export function buildSmoothIsochrones(
  cells: Array<{ lat: number; lng: number; t_eff: number }>
): IsochroneFeatureCollection {
  if (cells.length < 10) {
    return { type: "FeatureCollection", features: [] };
  }

  let xMin = Infinity;
  let xMax = -Infinity;
  let yMin = Infinity;
  let yMax = -Infinity;
  for (let i = 0; i < cells.length; i += 1) {
    const c = cells[i];
    if (c.lng < xMin) xMin = c.lng;
    if (c.lng > xMax) xMax = c.lng;
    if (c.lat < yMin) yMin = c.lat;
    if (c.lat > yMax) yMax = c.lat;
  }
  const pad = 0.02;
  xMin -= pad;
  xMax += pad;
  yMin -= pad;
  yMax += pad;

  const gridN = 120;
  const dx = (xMax - xMin) / (gridN - 1);
  const dy = (yMax - yMin) / (gridN - 1);

  // Spatial bucket index for fast IDW
  const binDeg = 0.025;
  const bins = new Map<string, Array<{ lat: number; lng: number; t_eff: number }>>();
  for (let i = 0; i < cells.length; i += 1) {
    const c = cells[i];
    const key = `${Math.floor(c.lng / binDeg)}:${Math.floor(c.lat / binDeg)}`;
    let b = bins.get(key);
    if (!b) {
      b = [];
      bins.set(key, b);
    }
    b.push(c);
  }

  const radiusSq = 0.022 * 0.022;
  const grid = new Float64Array(gridN * gridN);
  const masked = new Uint8Array(gridN * gridN);

  for (let j = 0; j < gridN; j += 1) {
    const gy = yMin + j * dy;
    const by = Math.floor(gy / binDeg);
    for (let i = 0; i < gridN; i += 1) {
      const gx = xMin + i * dx;
      const bx = Math.floor(gx / binDeg);
      let num = 0;
      let den = 0;
      let minDistSq = Infinity;
      let nearestVal = 999;
      for (let ox = -1; ox <= 1; ox += 1) {
        for (let oy = -1; oy <= 1; oy += 1) {
          const b = bins.get(`${bx + ox}:${by + oy}`);
          if (!b) continue;
          for (let k = 0; k < b.length; k += 1) {
            const p = b[k];
            const dlx = p.lng - gx;
            const dly = p.lat - gy;
            const dsq = dlx * dlx + dly * dly;
            if (dsq < minDistSq) {
              minDistSq = dsq;
              nearestVal = p.t_eff;
            }
            if (dsq <= radiusSq) {
              const d2 = dsq + 1e-7;
              const w = 1 / (d2 * d2);
              num += w * p.t_eff;
              den += w;
            }
          }
        }
      }
      const idx = j * gridN + i;
      if (minDistSq <= 0.025 * 0.025) {
        grid[idx] = den > 0 ? num / den : nearestVal;
      } else {
        grid[idx] = 999;
        masked[idx] = 1;
      }
    }
  }

  // 1-pass 3x3 Gaussian-like smoothing over unmasked nodes (preserves crisp 15-min inner rings)
  const tmp = new Float64Array(gridN * gridN);
  for (let pass = 0; pass < 1; pass += 1) {
    for (let j = 0; j < gridN; j += 1) {
      for (let i = 0; i < gridN; i += 1) {
        const idx = j * gridN + i;
        if (masked[idx]) {
          tmp[idx] = 999;
          continue;
        }
        let s = 0;
        let ws = 0;
        for (let oy = -1; oy <= 1; oy += 1) {
          const ny = j + oy;
          if (ny < 0 || ny >= gridN) continue;
          for (let ox = -1; ox <= 1; ox += 1) {
            const nx = i + ox;
            if (nx < 0 || nx >= gridN) continue;
            const nIdx = ny * gridN + nx;
            if (masked[nIdx]) continue;
            const w = ox === 0 && oy === 0 ? 4 : ox === 0 || oy === 0 ? 2 : 1;
            s += w * grid[nIdx];
            ws += w;
          }
        }
        tmp[idx] = ws > 0 ? s / ws : grid[idx];
      }
    }
    grid.set(tmp);
  }

  const interp = (v0: number, v1: number, c0: number, c1: number, lvl: number): number => {
    const denom = v1 - v0;
    if (Math.abs(denom) < 1e-9) return 0.5 * (c0 + c1);
    const t = Math.max(0, Math.min(1, (lvl - v0) / denom));
    return c0 + t * (c1 - c0);
  };

  const features: IsochroneFeatureCollection["features"] = [];

  for (const minutes of ISOCHRONE_THRESHOLDS) {
    let qualifyingCount = 0;
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i].t_eff <= minutes) qualifyingCount += 1;
    }
    if (qualifyingCount === 0) continue;

    const segs: Array<[[number, number], [number, number]]> = [];
    for (let j = 0; j < gridN - 1; j += 1) {
      const y0 = yMin + j * dy;
      const y1 = yMin + (j + 1) * dy;
      for (let i = 0; i < gridN - 1; i += 1) {
        const vbl = grid[j * gridN + i];
        const vbr = grid[j * gridN + i + 1];
        const vtr = grid[(j + 1) * gridN + i + 1];
        const vtl = grid[(j + 1) * gridN + i];
        if (vbl >= 900 || vbr >= 900 || vtr >= 900 || vtl >= 900) continue;
        let mask = 0;
        if (vbl <= minutes) mask |= 1;
        if (vbr <= minutes) mask |= 2;
        if (vtr <= minutes) mask |= 4;
        if (vtl <= minutes) mask |= 8;
        if (mask === 0 || mask === 15) continue;
        const x0 = xMin + i * dx;
        const x1 = xMin + (i + 1) * dx;
        const pts: Array<[number, number]> = [
          [interp(vbl, vbr, x0, x1, minutes), y0],
          [x1, interp(vbr, vtr, y0, y1, minutes)],
          [interp(vtl, vtr, x0, x1, minutes), y1],
          [x0, interp(vbl, vtl, y0, y1, minutes)],
        ];
        const pairs = MS_EDGE_TABLE[mask];
        for (let k = 0; k < pairs.length; k += 1) {
          segs.push([pts[pairs[k][0]], pts[pairs[k][1]]]);
        }
      }
    }

    if (segs.length === 0) continue;
    const tol = 1e-5;
    const qk = (p: [number, number]) => `${Math.round(p[0] / tol)}:${Math.round(p[1] / tol)}`;
    const adj = new Map<string, Array<[number, number]>>();
    for (let s = 0; s < segs.length; s += 1) {
      const ka = qk(segs[s][0]);
      const kb = qk(segs[s][1]);
      let la = adj.get(ka);
      if (!la) { la = []; adj.set(ka, la); }
      la.push([s, 0]);
      let lb = adj.get(kb);
      if (!lb) { lb = []; adj.set(kb, lb); }
      lb.push([s, 1]);
    }
    const used = new Uint8Array(segs.length);

    for (let s0 = 0; s0 < segs.length; s0 += 1) {
      if (used[s0]) continue;
      used[s0] = 1;
      const line: Array<[number, number]> = [segs[s0][0], segs[s0][1]];

      while (true) {
        const list = adj.get(qk(line[line.length - 1]));
        let next: [number, number] | null = null;
        if (list) {
          for (let k = 0; k < list.length; k += 1) {
            if (!used[list[k][0]]) { next = list[k]; break; }
          }
        }
        if (!next) break;
        used[next[0]] = 1;
        line.push(next[1] === 0 ? segs[next[0]][1] : segs[next[0]][0]);
      }
      while (true) {
        const list = adj.get(qk(line[0]));
        let next: [number, number] | null = null;
        if (list) {
          for (let k = 0; k < list.length; k += 1) {
            if (!used[list[k][0]]) { next = list[k]; break; }
          }
        }
        if (!next) break;
        used[next[0]] = 1;
        line.unshift(next[1] === 0 ? segs[next[0]][1] : segs[next[0]][0]);
      }

      if (line.length < 4) continue;
      let totalLen = 0;
      for (let k = 1; k < line.length; k += 1) {
        totalLen += Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]);
      }
      if (totalLen < (minutes <= 15 ? 0.008 : 0.015)) continue;
      const smoothed = chaikinSmoothPts(line, 2);
      const step = smoothed.length > 260 ? Math.ceil(smoothed.length / 260) : 1;
      const coords: Array<[number, number]> = [];
      for (let k = 0; k < smoothed.length; k += step) {
        coords.push([
          Number(smoothed[k][0].toFixed(4)),
          Number(smoothed[k][1].toFixed(4)),
        ]);
      }
      const lastPt = smoothed[smoothed.length - 1];
      const roundedLast: [number, number] = [Number(lastPt[0].toFixed(4)), Number(lastPt[1].toFixed(4))];
      if (
        coords.length === 0 ||
        coords[coords.length - 1][0] !== roundedLast[0] ||
        coords[coords.length - 1][1] !== roundedLast[1]
      ) {
        coords.push(roundedLast);
      }
      if (coords.length < 4) continue;
      features.push({
        type: "Feature",
        properties: {
          minutes,
          label: `${minutes}分`,
          cell_count: qualifyingCount,
        },
        geometry: {
          type: "LineString",
          coordinates: coords,
        },
      });
    }
  }

  return { type: "FeatureCollection", features };
}

/** Alias kept for compatibility with existing callers. */
export function buildClientIsochrones(
  cells: Array<{ h3_index: string; lat?: number; lng?: number; t_eff: number }>
): IsochroneFeatureCollection {
  const withCoords = cells.filter(
    (c): c is { h3_index: string; lat: number; lng: number; t_eff: number } =>
      typeof c.lat === "number" && typeof c.lng === "number"
  );
  return buildSmoothIsochrones(withCoords);
}

/**
 * Run exact reverse Dijkstra on the real N02 + GTFS hybrid network in-browser
 * and return a complete GridDataset for any reachable Greater Tokyo station.
 */
export function computeGridDatasetForStation(
  network: TransitNetworkBundle,
  dest: Destination,
  timeslot: Timeslot,
  txByH3: Map<string, SampleTransaction[]>,
  departureHour?: number
): GridDataset {
  const hour = departureHour ?? (timeslot === "morning" ? 8 : 13);
  const graph = buildReversedGraph(network, hour);
  const targetIndices = resolveTargetStationIndices(network, dest);
  if (targetIndices.length === 0) {
    throw new Error(`目的駅「${dest.name}」が路線ネットワーク内に見つかりません。`);
  }

  const targetSet = new Set(targetIndices);
  const dist = new Float64Array(graph.nodeCount);
  dist.fill(Infinity);
  const nextNode = new Int32Array(graph.nodeCount);
  nextNode.fill(-1);
  const nextEdge: Array<RevEdge | null> = new Array(graph.nodeCount).fill(null);

  const heap = new MinHeap();
  for (const tIdx of targetIndices) {
    const endNode = graph.endRailOffset + tIdx;
    dist[endNode] = 0;
    heap.push(endNode, 0);
  }

  while (heap.size > 0) {
    const [v, d] = heap.pop();
    if (d > dist[v]) continue;
    const edges = graph.revAdj[v];
    for (let i = 0; i < edges.length; i += 1) {
      const e = edges[i];
      const nd = d + e.weight;
      if (nd < dist[e.from]) {
        dist[e.from] = nd;
        nextNode[e.from] = v;
        nextEdge[e.from] = e;
        heap.push(e.from, nd);
      }
    }
  }

  // Reconstruct rail routes and station_rail_times (min across same-name stations)
  const railRoutes = new Array<RouteBreakdown | null>(graph.stationCount).fill(null);
  const stationRailTimes: Record<string, number> = {};
  for (let si = 0; si < graph.stationCount; si += 1) {
    let rr: RouteBreakdown | null;
    if (targetSet.has(si)) {
      rr = { t_wait: 0, t_ride: 0, t_transfer: 0, transfer_count: 0, used_lines: [] };
    } else {
      rr = reconstructRoute(graph.startRailOffset + si, nextNode, nextEdge);
    }
    railRoutes[si] = rr;
    if (rr !== null) {
      const sname = network.stations[si].name;
      const val = round1(rr.t_wait + rr.t_ride + rr.t_transfer);
      if (stationRailTimes[sname] === undefined || val < stationRailTimes[sname]) {
        stationRailTimes[sname] = val;
      }
    }
  }

  const rawCells: Array<Omit<GridCell, "theoretical_price" | "undervalued_score">> = [];

  for (let i = 0; i < network.base_cells.length; i += 1) {
    const bc = network.base_cells[i];
    const rr = railRoutes[bc.si];
    if (rr === null) continue;

    let chosen = rr;
    let chosenWalk = bc.tw;
    let chosenEff = chosenWalk + rr.t_wait + rr.t_ride + rr.t_transfer;

    if (bc.bi !== null && bc.tbw !== null) {
      const br = reconstructRoute(graph.startBusOffset + bc.bi, nextNode, nextEdge);
      if (br !== null) {
        const tEffBus = bc.tbw + br.t_wait + br.t_ride + br.t_transfer;
        if (tEffBus < chosenEff - 0.5) {
          chosen = br;
          chosenWalk = bc.tbw;
          chosenEff = tEffBus;
        }
      }
    }

    const lineIds: string[] = [];
    if (chosen.used_lines.length > 0) {
      for (const lid of chosen.used_lines) {
        if (!lineIds.includes(lid)) lineIds.push(lid);
      }
    } else {
      for (const li of bc.sl) {
        const lid = network.lines[li]?.id;
        if (lid && !lineIds.includes(lid)) lineIds.push(lid);
      }
    }

    rawCells.push({
      h3_index: bc.h,
      lat: bc.lat,
      lng: bc.lng,
      nearest_station: network.stations[bc.si].name,
      address: bc.ad ?? null,
      line_ids: lineIds,
      land_price: bc.lp,
      t_walk: round1(chosenWalk),
      t_wait: chosen.t_wait,
      t_ride: chosen.t_ride,
      t_transfer: chosen.t_transfer,
      transfer_count: chosen.transfer_count,
      t_eff: round1(chosenEff),
      sample_transactions: txByH3.get(bc.h) ?? [],
      land_use: landUseFromCode(bc.lu),
      crosses_river: bc.cr === 1 ? true : undefined,
      is_interpolated: bc.ip === 1 ? true : undefined,
    });
  }

  const regression = fitLogLinearOls(rawCells);
  const cells: GridCell[] = rawCells.map((c) => {
    const theo = Math.exp(regression.alpha + regression.beta * c.t_eff);
    const theoRounded = Math.round(theo / 100) * 100;
    const score = ((theo - c.land_price) / theo) * 100;
    return {
      ...c,
      theoretical_price: theoRounded,
      undervalued_score: round1(score),
    };
  });

  const isochrones = buildClientIsochrones(cells);

  return {
    meta: {
      dest_id: dest.id,
      timeslot,
      regression,
      data_source: "mlit_real_open_data_client_routed",
      cell_count: cells.length,
    },
    station_rail_times: stationRailTimes,
    cells,
    isochrones,
  };
}

/**
 * Build real 2016–2026 L01 TimelineDataset client-side for any custom station.
 */
export function computeTimelineForStation(
  network: TransitNetworkBundle,
  destId: string,
  morningGrid: GridDataset
): TimelineDataset {
  const years = network.timeline_years;
  const baseByH3 = new Map<string, NetworkBaseCell>();
  for (let i = 0; i < network.base_cells.length; i += 1) {
    baseByH3.set(network.base_cells[i].h, network.base_cells[i]);
  }

  const histEvents = network.historical_teff_events.map((ev) => ({
    year: ev.year,
    stations: new Set(ev.stations),
    addMin: ev.pre_opening_add_min,
  }));

  const series: TimelineDataset["series"] = {};
  for (let i = 0; i < morningGrid.cells.length; i += 1) {
    const cell = morningGrid.cells[i];
    const bc = baseByH3.get(cell.h3_index);
    if (!bc || !bc.ps || bc.ps.length !== years.length) continue;

    const baseT = cell.t_eff;
    const sname = cell.nearest_station;
    const tArr: number[] = [];
    for (let yi = 0; yi < years.length; yi += 1) {
      const yr = years[yi];
      let addM = (years.length - 1 - (yr - years[0])) * 0.05;
      for (const ev of histEvents) {
        if (yr < ev.year && ev.stations.has(sname)) {
          addM += ev.addMin;
        }
      }
      tArr.push(round1(baseT + addM));
    }
    tArr[tArr.length - 1] = round1(baseT);
    series[cell.h3_index] = { p: bc.ps, t: tArr };
  }

  const regressions: Record<string, RegressionParams> = {};
  const isochronesByYear: Record<string, IsochroneFeatureCollection> = {};
  const seriesEntries = Object.entries(series);

  for (let yi = 0; yi < years.length; yi += 1) {
    const yr = years[yi];
    const yrCells = seriesEntries.map(([h3Index, entry]) => {
      const bc = baseByH3.get(h3Index);
      return {
        h3_index: h3Index,
        lat: bc?.lat ?? 0,
        lng: bc?.lng ?? 0,
        land_price: entry.p[yi],
        t_eff: entry.t[yi],
      };
    });
    regressions[String(yr)] = fitLogLinearOls(yrCells);
    isochronesByYear[String(yr)] = buildSmoothIsochrones(yrCells);
  }

  return {
    dest_id: destId,
    years,
    events: network.timeline_events,
    regressions,
    series,
    isochrones_by_year: isochronesByYear,
  };
}
