import random
from dataclasses import dataclass

from app.models.pattern import INSTRUMENTS, STEPS, Pattern, Style

VELOCITIES = (70, 90, 110, 120)
PLAY_PROBABILITY = 0.7


@dataclass(frozen=True)
class StyleTemplate:
    tempo_range: tuple[int, int]
    # step indices (0-15) where each instrument is allowed to play
    candidate_steps: dict[str, tuple[int, ...]]


STYLE_TEMPLATES: dict[Style, StyleTemplate] = {
    Style.TECHNO: StyleTemplate(
        tempo_range=(120, 140),
        candidate_steps={
            "kick": (0, 4, 8, 12),
            "snare": (4, 12),
            "clap": (4, 12),
            "tom": (14, 15),
            "perc": (2, 6, 10, 14),
            "closed_hat": (0, 2, 4, 6, 8, 10, 12, 14),
            "open_hat": (2, 6, 10, 14),
            "bass": (0, 4, 8, 12),
        },
    ),
    Style.HOUSE: StyleTemplate(
        tempo_range=(118, 128),
        candidate_steps={
            "kick": (0, 4, 8, 12),
            "snare": (4, 12),
            "clap": (4, 12),
            "tom": (),
            "perc": (3, 7, 11, 15),
            "closed_hat": (2, 6, 10, 14),
            "open_hat": (2, 10),
            "bass": (0, 3, 6, 8, 11, 14),
        },
    ),
    Style.TECH_HOUSE: StyleTemplate(
        tempo_range=(122, 128),
        candidate_steps={
            "kick": (0, 4, 8, 12),
            "snare": (4, 12),
            "clap": (4, 12),
            "tom": (15,),
            "perc": (1, 3, 5, 7, 9, 11, 13, 15),
            "closed_hat": (0, 2, 4, 6, 8, 10, 12, 14),
            "open_hat": (6, 14),
            "bass": (0, 2, 4, 6, 8, 10, 12, 14),
        },
    ),
    Style.MINIMAL: StyleTemplate(
        tempo_range=(120, 130),
        candidate_steps={
            "kick": (0, 8),
            "snare": (),
            "clap": (12,),
            "tom": (),
            "perc": (5, 11),
            "closed_hat": (2, 6, 10, 14),
            "open_hat": (),
            "bass": (0, 8),
        },
    ),
    Style.DNB: StyleTemplate(
        tempo_range=(160, 180),
        candidate_steps={
            "kick": (0, 10),
            "snare": (4, 12),
            "clap": (4, 12),
            "tom": (14, 15),
            "perc": (2, 6, 9, 13),
            "closed_hat": (0, 2, 4, 6, 8, 10, 12, 14),
            "open_hat": (7,),
            "bass": tuple(range(STEPS)),
        },
    ),
}


def generate_pattern(style: Style, tempo: int, seed: int | None = None) -> Pattern:
    """Generate an 8x16 drum pattern deterministically. Same seed = same pattern."""
    if seed is None:
        seed = random.randint(0, 2**31 - 1)  # nosec B311 - reproducibility, not security

    rng = random.Random(seed)  # nosec B311 - reproducibility, not security
    template = STYLE_TEMPLATES[style]

    grid: list[list[int]] = []
    for instrument in INSTRUMENTS:
        row = [0] * STEPS
        for step in template.candidate_steps[instrument]:
            if rng.random() < PLAY_PROBABILITY:
                row[step] = rng.choice(VELOCITIES)
        grid.append(row)

    return Pattern(style=style, tempo=tempo, seed=seed, grid=grid)
