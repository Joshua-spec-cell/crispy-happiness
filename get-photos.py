#!/usr/bin/env python3
"""Downloads the stock photographs from Pexels into assets/images/graduation/. Standard library only."""
import pathlib, urllib.request

IDS = ['36993798', '7944061', '8106624', '7713436', '7942503', '7972735', '38846535', '5717304', '1181593', '1181571']
out = pathlib.Path(__file__).resolve().parent / "assets" / "images" / "graduation"
out.mkdir(parents=True, exist_ok=True)
failed = []
for i in IDS:
    url = f"https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w=1400"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=60) as r:
            (out / f"{i}.jpg").write_bytes(r.read())
        print("saved", i)
    except Exception as e:
        failed.append(i)
        print("FAILED", i, e)
print("Done." if not failed else f"{len(failed)} failed: save them by hand (see README).")
