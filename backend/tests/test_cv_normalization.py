from app.services.cv_service import _normalized_box


def test_detection_box_is_normalized_to_image_bounds() -> None:
    box = _normalized_box({"x": 500, "y": 250, "width": 300, "height": 200}, 1000, 500)

    assert box is not None
    assert box.x == 0.35
    assert box.y == 0.3
    assert box.width == 0.3
    assert box.height == 0.4


def test_malformed_provider_box_is_ignored() -> None:
    assert _normalized_box({"x": "bad"}, 100, 100) is None

