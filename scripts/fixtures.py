# Prints the reference values for src/domain/orbit/fixtures.ts, computed with Skyfield. Run from the repo root:
#   python3 -m venv .venv && .venv/bin/pip install skyfield==1.55
#   .venv/bin/python scripts/fixtures.py
# The first run downloads de421.bsp (17 MB).
import re
from pathlib import Path

import numpy as np
from skyfield.api import EarthSatellite, load, wgs84

L1, L2 = re.findall(r"'([12] 25544.*)'", Path("src/domain/orbit/fixtures.ts").read_text())
ts = load.timescale(builtin=True)
eph = load("de421.bsp")
iss = EarthSatellite(L1, L2, "ISS", ts)
heraklion = wgs84.latlon(35.3387, 25.1442, 50)


def every_second(hour, seconds):
    return ts.utc(2026, 12, 22, hour, 0, np.arange(seconds))


def elevation(t):
    return (iss - heraklion).at(t).altaz()[0].degrees


def windows(mask):
    edges = np.flatnonzero(np.diff(np.concatenate(([False], mask, [False])).astype(int)))
    return edges.reshape(-1, 2)


print("Reference rows")
for hour in (0, 6, 12, 18):
    t = ts.utc(2026, 12, 22, hour)
    el, az, distance = (iss - heraklion).at(t).altaz()
    position = iss.at(t)
    ground = wgs84.geographic_position_of(position)
    print(
        t.utc_iso(),
        f"az {az.degrees:.3f} el {el.degrees:.3f} range {distance.km:.1f}",
        f"lat {ground.latitude.degrees:.3f} lon {ground.longitude.degrees:.3f} alt {ground.elevation.km:.1f}",
        f"sunlit {bool(position.is_sunlit(eph))}",
    )

t = every_second(0, 86400)
print("First rise", t[windows(elevation(t) >= 0)[0][0]].utc_iso())

t = every_second(18, 3600)
print("First sunlight", t[int(np.argmax(iss.at(t).is_sunlit(eph)))].utc_iso())

print("Visible windows")
t = every_second(0, 7 * 86400)
el = elevation(t)
sun = (eph["earth"] + heraklion).at(t).observe(eph["sun"]).apparent().altaz()[0].degrees
visible = (el >= 10) & (sun < -6) & iss.at(t).is_sunlit(eph)
for first, after in windows(visible)[:3]:
    last = after - 1
    peak = first + int(np.argmax(el[first:after]))
    print(
        f"start {t[first].utc_iso()} peak {t[peak].utc_iso()} end {t[last].utc_iso()}",
        f"max el {el[peak]:.2f} length {last - first} s",
    )
