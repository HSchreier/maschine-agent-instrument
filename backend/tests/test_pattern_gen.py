import pytest

from app.models.pattern import INSTRUMENTS, STEPS, Style
from app.services.pattern_gen import STYLE_TEMPLATES, generate_pattern


def test_deterministic_with_same_seed():
    p1 = generate_pattern(style=Style.TECHNO, tempo=128, seed=42)
    p2 = generate_pattern(style=Style.TECHNO, tempo=128, seed=42)
    assert p1.grid == p2.grid


def test_different_seeds_usually_differ():
    p1 = generate_pattern(style=Style.TECHNO, tempo=128, seed=1)
    p2 = generate_pattern(style=Style.TECHNO, tempo=128, seed=2)
    assert p1.grid != p2.grid


def test_grid_shape():
    pattern = generate_pattern(style=Style.HOUSE, tempo=124, seed=7)
    assert len(pattern.grid) == len(INSTRUMENTS)
    assert all(len(row) == STEPS for row in pattern.grid)


def test_velocities_in_valid_midi_range():
    pattern = generate_pattern(style=Style.DNB, tempo=170, seed=3)
    for row in pattern.grid:
        for velocity in row:
            assert 0 <= velocity <= 127


def test_only_plays_on_candidate_steps():
    style = Style.MINIMAL
    pattern = generate_pattern(style=style, tempo=125, seed=5)
    template = STYLE_TEMPLATES[style]
    for instrument, row in zip(INSTRUMENTS, pattern.grid):
        allowed = set(template.candidate_steps[instrument])
        played = {i for i, v in enumerate(row) if v > 0}
        assert played <= allowed


@pytest.mark.parametrize("style", list(Style))
def test_all_styles_generate_without_seed(style):
    pattern = generate_pattern(style=style, tempo=128)
    assert pattern.seed is not None
    assert len(pattern.grid) == len(INSTRUMENTS)


def test_no_seed_still_reproducible_once_captured():
    pattern = generate_pattern(style=Style.TECH_HOUSE, tempo=125)
    replay = generate_pattern(style=Style.TECH_HOUSE, tempo=125, seed=pattern.seed)
    assert pattern.grid == replay.grid
