#!/usr/bin/env python3
"""
fetch_profiles.py - dumps developers and unique-badge holders from api.exteragram.app
"""

import json
import urllib.request

API_URL = "https://api.exteragram.app/api/v1/profiles"

# documentId -> human label (known from static analysis)
KNOWN_BADGES = {
    5391059537102927631: "supporter (default)",
    5359407509327085568: "dev (default)",
}


def fetch() -> list[dict]:
    with urllib.request.urlopen(API_URL) as r:
        return json.load(r)


def fmt_badge(badge: dict | None) -> str:
    if not badge:
        return "(no badge)"
    doc_id = badge["documentId"]
    label = KNOWN_BADGES.get(doc_id, "")
    text = badge.get("text", "")
    parts = [str(doc_id)]
    if label:
        parts.append(label)
    if text:
        parts.append(f'"{text}"')
    return "  ".join(parts)


def fmt_now_playing(np: dict | None) -> str:
    if not np or np.get("serviceType") == "NONE":
        return ""
    svc = np["serviceType"]
    user = np.get("username", "")
    return f"{svc}/{user}" if user else svc


def print_section(title: str, profiles: list[dict]) -> None:
    print(f"\n{title} ({len(profiles)})")
    for p in profiles:
        np = fmt_now_playing(p.get("nowPlaying"))
        np_str = f" [{np}]" if np else ""
        can_change = " [canChange]" if p.get("canChangeBadge") else ""
        print(f"id={p['id']} {fmt_badge(p.get('badge'))}{can_change}{np_str}")


def main() -> None:
    profiles = fetch()
    print(f"total profiles: {len(profiles)}")

    devs = [p for p in profiles if p["status"] == "DEVELOPER"]
    unique = [
        p for p in profiles if p.get("canChangeBadge") and p["status"] != "DEVELOPER"
    ]

    print_section("DEVELOPERS", devs)
    print_section("UNIQUE BADGE (canChangeBadge, non-dev)", unique)

    # summary
    badge_counts: dict[int, int] = {}
    for p in profiles:
        if p.get("badge"):
            doc_id = p["badge"]["documentId"]
            badge_counts[doc_id] = badge_counts.get(doc_id, 0) + 1

    print(f"\nBADGE DISTRIBUTION")
    for doc_id, count in sorted(badge_counts.items(), key=lambda x: -x[1]):
        label = KNOWN_BADGES.get(doc_id, "")
        label_str = f" ({label})" if label else ""
        print(f"{doc_id}{label_str}: {count}")


if __name__ == "__main__":
    main()
