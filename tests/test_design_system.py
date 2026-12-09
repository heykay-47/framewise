from pathlib import Path

import pytest

ROOT = Path(__file__).parents[1]
SURFACES = (ROOT / "site", ROOT / "feedback_triage" / "web_static")
SHARED = sorted(
    str(path.relative_to(SURFACES[0]))
    for pattern in ("tokens.css", "vendor/*", "fonts/*")
    for path in SURFACES[0].glob(pattern)
)


def test_shared_assets_exist() -> None:
    assert "tokens.css" in SHARED
    assert {"vendor/gsap.min.js", "vendor/ScrollTrigger.min.js"} <= set(SHARED)


@pytest.mark.parametrize("relative", SHARED)
def test_hosted_demo_and_review_app_share_identical_design_assets(relative: str) -> None:
    demo, app = (surface / relative for surface in SURFACES)
    assert app.is_file(), f"{relative} is missing from the review app"
    assert demo.read_bytes() == app.read_bytes(), f"{relative} differs; copy site/{relative} to the review app"
