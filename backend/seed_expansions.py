import asyncio
from app.database import async_session, init_db, Base, engine
from app.models import Expansion

EXPANSIONS = [
    {"id": "exp_001", "name": "Komplete 1 Standard", "category": "Drum Kits", "drum_sounds": ["Kick", "Snare", "Hihat", "Clap"], "color_hex": "#FF6B6B"},
    {"id": "exp_002", "name": "Studio Drums", "category": "Drum Kits", "drum_sounds": ["Kick 808", "Snare Crack", "Hihat Tight", "Clap Tight"], "color_hex": "#4ECDC4"},
    {"id": "exp_003", "name": "Hip Hop Essentials", "category": "Hip Hop", "drum_sounds": ["Kick Hip Hop", "Snare Hip Hop", "Hihat 90s", "Perc Clap"], "color_hex": "#45B7D1"},
    {"id": "exp_004", "name": "Techno Tools", "category": "Electronic", "drum_sounds": ["Kick Deep", "Snare Tech", "Hihat Open", "Tom Perc"], "color_hex": "#FFA07A"},
    {"id": "exp_005", "name": "House Grooves", "category": "House", "drum_sounds": ["Kick House", "Clap House", "Hihat House", "Cowbell"], "color_hex": "#98D8C8"},
    {"id": "exp_006", "name": "Dubstep Arsenal", "category": "Bass Music", "drum_sounds": ["Kick Dub", "Snare Dub", "Hihat Dub", "Perc Dub"], "color_hex": "#F7DC6F"},
    {"id": "exp_007", "name": "Trap Library", "category": "Trap", "drum_sounds": ["Kick Trap", "Snare Trap", "Hihat Trap", "Rim Trap"], "color_hex": "#BB8FCE"},
    {"id": "exp_008", "name": "Soul Samples", "category": "Soul", "drum_sounds": ["Kick Soul", "Snare Soul", "Hihat Soul", "Perc Soul"], "color_hex": "#85C1E2"},
    {"id": "exp_009", "name": "Jazz Percussion", "category": "Jazz", "drum_sounds": ["Kick Jazz", "Brush", "Ride", "Tom High"], "color_hex": "#F8B195"},
    {"id": "exp_010", "name": "Funk Master", "category": "Funk", "drum_sounds": ["Kick Funk", "Snare Funk", "Hihat Funk", "Cowbell Funk"], "color_hex": "#C7CEEA"},
    {"id": "exp_011", "name": "Cinematic Drums", "category": "Cinematic", "drum_sounds": ["Kick Cinematic", "Snare Cinematic", "Perc Cinematic", "Tom Epic"], "color_hex": "#FF9999"},
    {"id": "exp_012", "name": "Ambient Textures", "category": "Ambient", "drum_sounds": ["Pad Ambient", "Pad Wash", "Perc Ambient", "Bell"], "color_hex": "#99CCFF"},
    {"id": "exp_013", "name": "Garage Rock", "category": "Rock", "drum_sounds": ["Kick Rock", "Snare Rock", "Ride Rock", "Tom Rock"], "color_hex": "#FFCC99"},
    {"id": "exp_014", "name": "Reggae Vibes", "category": "Reggae", "drum_sounds": ["Kick Reggae", "Snare Reggae", "Hihat Reggae", "Wood Block"], "color_hex": "#99FF99"},
    {"id": "exp_015", "name": "Afrobeat", "category": "World", "drum_sounds": ["Kick Afro", "Snare Afro", "Cowbell Afro", "Perc Afro"], "color_hex": "#FFFF99"},
    {"id": "exp_016", "name": "Latin Percussion", "category": "World", "drum_sounds": ["Kick Latin", "Clap Latin", "Conga", "Timbales"], "color_hex": "#FF99CC"},
    {"id": "exp_017", "name": "Minimal Beats", "category": "Minimal", "drum_sounds": ["Kick Min", "Snare Min", "Perc Min", "Click"], "color_hex": "#CC99FF"},
    {"id": "exp_018", "name": "Deep House", "category": "House", "drum_sounds": ["Kick Deep", "Snare Deep", "Hihat Deep", "Shaker Deep"], "color_hex": "#99FFCC"},
    {"id": "exp_019", "name": "Trance Essentials", "category": "Trance", "drum_sounds": ["Kick Trance", "Snare Trance", "Hihat Trance", "Perc Trance"], "color_hex": "#CCFFFF"},
    {"id": "exp_020", "name": "Hardstyle", "category": "Hard Dance", "drum_sounds": ["Kick Hard", "Snare Hard", "Hihat Hard", "Perc Hard"], "color_hex": "#FFCCCC"},
]

EXPANSIONS += [
    {"id": f"exp_{str(i).zfill(3)}", "name": f"Expansion {i}", "category": "Generic",
     "drum_sounds": ["Kick", "Snare", "Hihat", "Perc"], "color_hex": "#" + format(hash(i) & 0xFFFFFF, '06x')}
    for i in range(21, 115)
]

async def seed_database():
    await init_db()

    async with async_session() as session:
        for exp_data in EXPANSIONS:
            expansion = Expansion(**exp_data)
            session.add(expansion)

        await session.commit()
        print(f"✅ Seeded {len(EXPANSIONS)} expansions")

if __name__ == "__main__":
    asyncio.run(seed_database())
