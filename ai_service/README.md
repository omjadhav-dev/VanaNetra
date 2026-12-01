# VanaNetra AI Microservice — Phase 1

Flask service that wraps the SegFormer deforestation model.
Runs on **port 5001** and is called by the Node.js backend.

## Setup

```bash
cd ai_service
pip install -r requirements.txt
python app.py
```

The first run downloads ~340 MB of SegFormer weights from Hugging Face (cached afterwards).

## Phase 1 Changes (Sentinel Integration)

| What changed | Why |
|---|---|
| `source` param added to `/predict` | Triggers NDVI pre-screen for satellite imagery |
| NDVI pre-screening | Skips heavy SegFormer model when no meaningful change detected — saves compute |
| `/predict-sentinel` endpoint | Dedicated route for cron job calls, always runs NDVI screen |
| `/predict-batch` endpoint | Processes multiple zones in one call, reducing cron HTTP overhead |
| Extended `/health` | Returns model config and all endpoint names |
| `processing_time_s` in responses | Helps monitor pipeline performance |
| `model_run` field in responses | Tells backend whether SegFormer ran or NDVI pre-screen was enough |

## Endpoints

### `GET /health`
Returns service status, model name, and current config thresholds.

---

### `POST /predict` — Manual and Sentinel analysis

| Form field | Required for | Description |
|---|---|---|
| `mode` | always | `"change"` or `"landcover"` |
| `source` | optional | `"manual"` (default) or `"sentinel"` |
| `image` | `mode=landcover` | single satellite image |
| `before` | `mode=change` | earlier satellite image |
| `after` | `mode=change` | later satellite image |

**source="manual"** (original behaviour — unchanged):
- No NDVI pre-screen
- SegFormer always runs
- `ndvi` field is `null` in response

**source="sentinel"** (new):
- NDVI pre-screen runs first
- If NDVI delta < threshold → returns early with `model_run: false`
- If NDVI delta >= threshold → SegFormer runs
- `ndvi` field contains before/after NDVI stats in response

#### Change detection response
```json
{
  "mode": "change",
  "source": "manual",
  "model_run": true,
  "ndvi": null,
  "vegetation_lost_pct": 12.4,
  "pixels_lost": 48200,
  "total_pixels": 388800,
  "confidence": 91.3,
  "before_confidence": 90.7,
  "after_confidence": 91.9,
  "result_image_b64": "<base64 PNG with red overlay>",
  "lost_tree_spots": [
    { "id": 1, "centroid_x": 320, "centroid_y": 210, "pixels_lost": 3200 }
  ],
  "spot_count": 32,
  "processing_time_s": 4.2
}
```

#### When NDVI pre-screen skips the model (source=sentinel, no change)
```json
{
  "mode": "change",
  "source": "sentinel",
  "model_run": false,
  "skip_reason": "ndvi_delta_below_threshold",
  "ndvi": {
    "before": { "mean": 0.31, "veg_pixel_pct": 68.2 },
    "after":  { "mean": 0.30, "veg_pixel_pct": 67.9 },
    "delta":  0.01,
    "skip_model": true,
    "pixel_loss_pct_ndvi": 0.8
  },
  "vegetation_lost_pct": 0.0,
  "pixels_lost": 0,
  "result_image_b64": null,
  "lost_tree_spots": [],
  "spot_count": 0,
  "processing_time_s": 0.08
}
```

---

### `POST /predict-sentinel` — Dedicated cron endpoint

Multipart form:

| Field | Required | Description |
|---|---|---|
| `before` | yes | RGB PNG tile from Sentinel Hub |
| `after` | yes | RGB PNG tile from Sentinel Hub |
| `zone_id` | no | Region ID for logging |

Always runs NDVI pre-screen. Response is same as `/predict` with `source=sentinel`,
plus a `zone_id` field echoed back.

---

### `POST /predict-batch` — Batch processing for cron job

JSON body (not multipart):

```json
{
  "zones": [
    {
      "zone_id": "<mongodb-region-id>",
      "before_b64": "<base64 PNG>",
      "after_b64": "<base64 PNG>"
    }
  ]
}
```

Maximum 50 zones per call. Processes sequentially. Returns:

```json
{
  "results": [
    {
      "zone_id": "...",
      "success": true,
      "result": { "...change detection result..." }
    }
  ],
  "total": 3,
  "processed": 2,
  "failed": 1
}
```

---

## NDVI Thresholds (tunable in app.py)

| Constant | Default | Meaning |
|---|---|---|
| `NDVI_VEG_THRESHOLD` | 0.25 | NDVI score above which a pixel is "vegetated" |
| `NDVI_CHANGE_THRESHOLD` | 0.03 | Minimum NDVI delta to trigger SegFormer |

**If you get too many false negatives** (real deforestation not detected):
Lower `NDVI_CHANGE_THRESHOLD` to 0.01.

**If you get too many false positives** (seasonal variation triggering alerts):
Raise `NDVI_CHANGE_THRESHOLD` to 0.05.

---

## Option A → Option B Upgrade Path

Currently (Option A): two Sentinel Hub API calls per zone — one RGB PNG for
the SegFormer model, one separate call for NDVI values.

When ready to upgrade (Option B): switch Sentinel Hub to return a 4-band
evalscript where band 4 = real NDVI (computed from B08/B04). Then in `app.py`:

1. In `compute_ndvi_rgb()`, read `img_array[:, :, 3]` directly instead of computing the proxy.
2. Split the 4-band image into `img_rgb = img[:, :, :3]` before passing to SegFormer.

**That's the only change.** All endpoints, thresholds, response formats, and
Node.js integration stay identical.

---

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `AI_SERVICE_URL` | `http://localhost:5001` | Set in backend `.env` |