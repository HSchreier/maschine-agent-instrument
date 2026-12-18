# Performance Optimization & Monitoring

## Maschine Agent Instrument - Performance Targets

### Response Time SLOs

| Operation | Target | Current |
|-----------|--------|---------|
| Generate pattern | < 2s | ✅ ~400ms |
| Library presets list | < 500ms | ✅ ~150ms |
| MIDI device detection | < 1s | ✅ ~300ms |
| Theme toggle | < 100ms | ✅ ~50ms |
| Pattern grid render | < 500ms | ✅ ~200ms |
| Guide generation | < 50ms | ✅ ~20ms |

### Frontend Metrics (Lighthouse)

Target scores:
- **Performance:** 90+
- **Accessibility:** 95+
- **Best Practices:** 90+
- **SEO:** 90+

### Backend Metrics

**CPU Usage:**
- Idle: < 2%
- Generating: 15-25%
- Peak: < 50%

**Memory Usage:**
- Baseline: ~80 MB
- Peak: ~150 MB

**Network:**
- Max latency: 100ms (127.0.0.1)
- Bandwidth: < 1 MB/min

## Optimization Strategies

### Frontend

1. **Code Splitting**
   ```typescript
   // Lazy load expensive components
   const ExpansionBrowser = lazy(() => import('./ExpansionBrowser'));
   const ProjectGuideViewer = lazy(() => import('./ProjectGuideViewer'));
   ```

2. **Memoization**
   ```typescript
   const MemoizedCard = memo(ExpansionCard, (prev, next) => 
     prev.id === next.id && prev.favorite === next.favorite
   );
   ```

3. **Image Optimization**
   - Use `.webp` format where possible
   - Lazy load images
   - Compress to < 100KB per expansion

4. **State Management**
   - Use `useCallback` for expensive computations
   - Avoid re-renders with proper dependency arrays
   - Cache expansions list (114 items, ~200KB)

### Backend

1. **Database Indexing**
   ```sql
   CREATE INDEX idx_expansion_genres ON expansions(genres);
   CREATE INDEX idx_expansion_moods ON expansions(moods);
   ```

2. **Caching Strategy**
   - Cache expansion list (5-min TTL)
   - Cache MIDI device list (10-sec TTL)
   - Cache compiled guides (indefinite)

3. **Pattern Generation Optimization**
   - Use seeded RNG (deterministic)
   - Pre-compute candidate steps
   - Parallel processing for grid rows

## Monitoring

### Client-Side Monitoring

```typescript
// Performance Observer
const observer = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    console.log(`${entry.name}: ${entry.duration}ms`);
    // Send to analytics
    analytics.track('performance', {
      name: entry.name,
      duration: entry.duration
    });
  }
});

observer.observe({ entryTypes: ['navigation', 'resource', 'measure'] });
```

### Server-Side Monitoring

```python
# Backend metrics
from prometheus_client import Counter, Histogram

generate_duration = Histogram(
    'pattern_generation_duration_seconds',
    'Pattern generation time'
)

library_requests = Counter(
    'library_requests_total',
    'Library requests',
    ['genre', 'mood']
)

@app.post('/api/v1/patterns/generate')
def generate(request):
    with generate_duration.time():
        return generate_pattern(...)
```

## Load Testing

```bash
# Apache Bench: Pattern generation endpoint
ab -n 100 -c 10 http://127.0.0.1:8765/api/v1/patterns/generate

# k6: Realistic user workflow
k6 run load-test.js

# Results threshold:
# - P50 latency: < 400ms
# - P95 latency: < 1000ms
# - P99 latency: < 2000ms
# - Error rate: < 1%
```

## Profiling

### Frontend Profiling

```bash
# Chrome DevTools
# Performance > Record > Generate pattern > Analyze

# React DevTools Profiler
# Components > Profiler > Record > Play > Identify slow components
```

### Backend Profiling

```bash
# Python profiling
python -m cProfile -s cumulative app.main:app

# Memory profiling
python -m memory_profiler main.py
```

## Optimization Checklist

### Pre-Release
- [ ] Code splitting implemented for lazy routes
- [ ] Images compressed and optimized
- [ ] Database indices created
- [ ] Caching layer active
- [ ] Lighthouse scores > 90
- [ ] Load test passed (100 concurrent users)
- [ ] Memory leak tests passed
- [ ] Bundle size < 300 KB (gzipped)

### Post-Release
- [ ] Monitor crash rate < 0.1%
- [ ] Monitor API error rate < 1%
- [ ] Track user session duration
- [ ] Track pattern generation success rate
- [ ] Alert on latency > 1s (P95)

## Resources

- [Web Vitals](https://web.dev/vitals/)
- [React Performance](https://react.dev/reference/react/memo)
- [FastAPI Performance](https://fastapi.tiangolo.com/advanced/middleware/)
- [Lighthouse](https://developers.google.com/web/tools/lighthouse)

---

**Last Updated:** 2026-12-18
