"""
VanaNetra Phase 1 — endpoint test script.
Run this AFTER starting app.py to verify all endpoints work.

Usage:
    python test_phase1.py

It creates two synthetic satellite-like images (green forest + cleared patch)
and tests every endpoint. No real satellite images needed.
"""

import io
import base64
import json
import sys
import numpy as np
from PIL import Image, ImageDraw
import requests

BASE_URL = "http://localhost:5001"


# ---------------------------------------------------------------------------
# Synthetic image helpers
# ---------------------------------------------------------------------------

def make_forest_image(width=256, height=256) -> Image.Image:
    """Green forest image — high vegetation."""
    arr = np.zeros((height, width, 3), dtype=np.uint8)
    arr[:, :, 0] = 30    # R
    arr[:, :, 1] = 120   # G  (high green = forest)
    arr[:, :, 2] = 30    # B
    # Add some variation
    noise = np.random.randint(-20, 20, arr.shape, dtype=np.int16)
    arr = np.clip(arr.astype(np.int16) + noise, 0, 255).astype(np.uint8)
    return Image.fromarray(arr)


def make_cleared_image(width=256, height=256, cleared_pct=0.25) -> Image.Image:
    """Forest image with a cleared rectangular patch (bare soil = brownish)."""
    img = make_forest_image(width, height)
    draw = ImageDraw.Draw(img)
    # Clear a rectangle in the middle
    x0 = int(width * 0.25)
    y0 = int(height * 0.25)
    x1 = x0 + int(width * cleared_pct * 2)
    y1 = y0 + int(height * cleared_pct * 2)
    draw.rectangle([x0, y0, x1, y1], fill=(139, 100, 60))  # brown = bare soil
    return img


def img_to_bytes(img: Image.Image) -> bytes:
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def img_to_b64(img: Image.Image) -> str:
    return base64.b64encode(img_to_bytes(img)).decode()


# ---------------------------------------------------------------------------
# Test functions
# ---------------------------------------------------------------------------

def test_health():
    print("\n[1] Testing /health ...")
    r = requests.get(f"{BASE_URL}/health")
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    data = r.json()
    assert data["status"] == "ok"
    assert "config" in data
    assert "endpoints" in data
    print("    ✓ /health OK")
    print(f"    Config: {json.dumps(data['config'], indent=6)}")


def test_predict_landcover_manual():
    print("\n[2] Testing /predict  mode=landcover  source=manual ...")
    forest = img_to_bytes(make_forest_image())
    r = requests.post(
        f"{BASE_URL}/predict",
        data={"mode": "landcover", "source": "manual"},
        files={"image": ("forest.png", forest, "image/png")},
    )
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
    data = r.json()
    assert data["mode"] == "landcover"
    assert "vegetation_pct" in data
    assert "classification" in data
    assert "processing_time_s" in data
    print(f"    ✓ vegetation_pct={data['vegetation_pct']}%  "
          f"classification={data['classification']}  "
          f"time={data['processing_time_s']}s")


def test_predict_change_manual():
    print("\n[3] Testing /predict  mode=change  source=manual ...")
    before = img_to_bytes(make_forest_image())
    after  = img_to_bytes(make_cleared_image())
    r = requests.post(
        f"{BASE_URL}/predict",
        data={"mode": "change", "source": "manual"},
        files={
            "before": ("before.png", before, "image/png"),
            "after":  ("after.png",  after,  "image/png"),
        },
    )
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
    data = r.json()
    assert data["mode"] == "change"
    assert data["model_run"] is True          # manual always runs model
    assert data["ndvi"] is None               # no NDVI for manual
    assert "vegetation_lost_pct" in data
    assert "result_image_b64" in data
    print(f"    ✓ model_run={data['model_run']}  "
          f"loss={data['vegetation_lost_pct']}%  "
          f"spots={data['spot_count']}  "
          f"time={data['processing_time_s']}s")


def test_predict_change_sentinel_with_change():
    print("\n[4] Testing /predict  mode=change  source=sentinel  (significant change) ...")
    before = img_to_bytes(make_forest_image())
    after  = img_to_bytes(make_cleared_image(cleared_pct=0.40))  # large clearing
    r = requests.post(
        f"{BASE_URL}/predict",
        data={"mode": "change", "source": "sentinel"},
        files={
            "before": ("before.png", before, "image/png"),
            "after":  ("after.png",  after,  "image/png"),
        },
    )
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
    data = r.json()
    assert data["source"] == "sentinel"
    assert data["ndvi"] is not None              # NDVI always computed for sentinel
    print(f"    ✓ model_run={data['model_run']}  "
          f"ndvi_delta={data['ndvi']['delta']}  "
          f"loss={data['vegetation_lost_pct']}%  "
          f"time={data['processing_time_s']}s")
    if data["model_run"]:
        print(f"      → SegFormer ran (delta above threshold)")
    else:
        print(f"      → SegFormer skipped (delta below threshold)")


def test_predict_change_sentinel_no_change():
    print("\n[5] Testing /predict  mode=change  source=sentinel  (no change — model should skip) ...")
    # Same image for before and after = zero NDVI delta
    forest = img_to_bytes(make_forest_image())
    r = requests.post(
        f"{BASE_URL}/predict",
        data={"mode": "change", "source": "sentinel"},
        files={
            "before": ("before.png", forest, "image/png"),
            "after":  ("after.png",  forest, "image/png"),
        },
    )
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
    data = r.json()
    assert data["source"] == "sentinel"
    assert data["model_run"] is False            # should be skipped
    assert data["skip_reason"] == "ndvi_delta_below_threshold"
    assert data["vegetation_lost_pct"] == 0.0
    print(f"    ✓ model_run={data['model_run']}  "
          f"skip_reason={data['skip_reason']}  "
          f"ndvi_delta={data['ndvi']['delta']}")


def test_predict_sentinel_endpoint():
    print("\n[6] Testing /predict-sentinel ...")
    before = img_to_bytes(make_forest_image())
    after  = img_to_bytes(make_cleared_image())
    r = requests.post(
        f"{BASE_URL}/predict-sentinel",
        data={"zone_id": "test-region-001"},
        files={
            "before": ("before.png", before, "image/png"),
            "after":  ("after.png",  after,  "image/png"),
        },
    )
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
    data = r.json()
    assert data["zone_id"] == "test-region-001"
    assert data["source"] == "sentinel"
    print(f"    ✓ zone_id={data['zone_id']}  "
          f"model_run={data['model_run']}  "
          f"loss={data['vegetation_lost_pct']}%")


def test_predict_batch():
    print("\n[7] Testing /predict-batch (3 zones) ...")
    forest_b64  = img_to_b64(make_forest_image())
    cleared_b64 = img_to_b64(make_cleared_image())

    payload = {
        "zones": [
            # Zone 1: real change
            {
                "zone_id":    "zone-001",
                "before_b64": forest_b64,
                "after_b64":  cleared_b64,
            },
            # Zone 2: no change (same image)
            {
                "zone_id":    "zone-002",
                "before_b64": forest_b64,
                "after_b64":  forest_b64,
            },
            # Zone 3: missing after — should fail gracefully
            {
                "zone_id":    "zone-003",
                "before_b64": forest_b64,
            },
        ]
    }

    r = requests.post(
        f"{BASE_URL}/predict-batch",
        json=payload,
    )
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
    data = r.json()
    assert data["total"]  == 3
    assert data["failed"] == 1   # zone-003 missing after_b64

    for res in data["results"]:
        status = "✓" if res["success"] else "✗"
        if res["success"]:
            r_data = res["result"]
            print(f"    {status} zone={res['zone_id']}  "
                  f"model_run={r_data['model_run']}  "
                  f"loss={r_data['vegetation_lost_pct']}%")
        else:
            print(f"    {status} zone={res['zone_id']}  error={res['error']}")

    print(f"    Batch summary: total={data['total']}  "
          f"processed={data['processed']}  failed={data['failed']}")


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main():
    print("=" * 60)
    print("  VanaNetra Phase 1 — AI Service Tests")
    print("=" * 60)
    print(f"  Target: {BASE_URL}")

    # Quick connection check
    try:
        requests.get(f"{BASE_URL}/health", timeout=5)
    except Exception:
        print(f"\n  ✗ Cannot reach {BASE_URL}")
        print("    Make sure app.py is running: python app.py")
        sys.exit(1)

    tests = [
        test_health,
        test_predict_landcover_manual,
        test_predict_change_manual,
        test_predict_change_sentinel_with_change,
        test_predict_change_sentinel_no_change,
        test_predict_sentinel_endpoint,
        test_predict_batch,
    ]

    passed = 0
    for t in tests:
        try:
            t()
            passed += 1
        except AssertionError as e:
            print(f"    ✗ ASSERTION FAILED: {e}")
        except Exception as e:
            print(f"    ✗ ERROR: {e}")

    print("\n" + "=" * 60)
    print(f"  Results: {passed}/{len(tests)} tests passed")
    print("=" * 60)

    if passed == len(tests):
        print("  ✓ Phase 1 AI service is ready. Proceed to Phase 2.")
    else:
        print("  ✗ Fix failing tests before proceeding to Phase 2.")

    sys.exit(0 if passed == len(tests) else 1)


if __name__ == "__main__":
    main()