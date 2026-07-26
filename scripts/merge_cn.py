#!/usr/bin/env python3
"""Merge last30days-cn JSON with logged-in Chrome direct-search evidence."""

from __future__ import annotations

import argparse
import copy
import json
import sys
from pathlib import Path
from typing import Any
from urllib.parse import urlsplit, urlunsplit


PLATFORMS = (
    "weibo",
    "xiaohongshu",
    "bilibili",
    "zhihu",
    "douyin",
    "wechat",
    "baidu",
    "toutiao",
    "tieba",
    "kuaishou",
)

DIRECT_STATES = {"success", "partial", "blocked", "error", "skipped"}


def load_json(path: str | None) -> dict[str, Any]:
    if not path:
        return {}
    if path == "-":
        return json.load(sys.stdin)
    with Path(path).open(encoding="utf-8") as handle:
        return json.load(handle)


def validate_direct(data: dict[str, Any]) -> None:
    """Validate the core contract without adding a jsonschema dependency."""
    if not data:
        return

    required = ("query", "collected_at", "source_status", "items_by_source")
    missing = [key for key in required if key not in data]
    if missing:
        raise ValueError(
            "direct evidence missing required fields: " + ", ".join(missing)
        )
    if not isinstance(data["query"], str) or not data["query"].strip():
        raise ValueError("direct evidence query must be a non-empty string")
    if not isinstance(data["source_status"], dict):
        raise ValueError("direct evidence source_status must be an object")
    if not isinstance(data["items_by_source"], dict):
        raise ValueError("direct evidence items_by_source must be an object")

    for platform, status in data["source_status"].items():
        if not isinstance(status, dict) or status.get("state") not in DIRECT_STATES:
            raise ValueError(
                f"direct evidence source_status.{platform}.state is invalid"
            )

    for platform, items in data["items_by_source"].items():
        if not isinstance(items, list):
            raise ValueError(
                f"direct evidence items_by_source.{platform} must be an array"
            )
        for index, item in enumerate(items):
            if not isinstance(item, dict):
                raise ValueError(
                    f"direct evidence {platform}[{index}] must be an object"
                )
            missing_item = [
                key
                for key in ("item_id", "title", "url")
                if item.get(key) in (None, "")
            ]
            if missing_item:
                raise ValueError(
                    f"direct evidence {platform}[{index}] missing: "
                    + ", ".join(missing_item)
                )


def canonical_url(value: str | None) -> str:
    if not value:
        return ""
    parts = urlsplit(value)
    path = parts.path.rstrip("/") or "/"
    return urlunsplit((parts.scheme.lower(), parts.netloc.lower(), path, "", ""))


def identity(item: dict[str, Any]) -> tuple[str, str]:
    item_id = item.get("id") or item.get("item_id") or item.get("bvid")
    if item_id is not None and str(item_id).strip():
        return ("id", str(item_id).strip())
    return ("url", canonical_url(item.get("url")))


def merge_dict(base: dict[str, Any], extra: dict[str, Any]) -> dict[str, Any]:
    """Fill gaps without replacing richer engine evidence."""
    merged = copy.deepcopy(base)
    for key, value in extra.items():
        if value in (None, "", [], {}):
            continue
        current = merged.get(key)
        if isinstance(current, dict) and isinstance(value, dict):
            merged[key] = merge_dict(current, value)
        elif current in (None, "", [], {}):
            merged[key] = copy.deepcopy(value)
    return merged


def evidence_payload(item: dict[str, Any]) -> dict[str, Any]:
    return {
        "level": (item.get("metadata") or {}).get("evidence_level", "search_card"),
        "raw_card_text": item.get("raw_card_text")
        or item.get("body")
        or item.get("snippet")
        or item.get("title", ""),
        "captured_fields": {
            "title": item.get("title", ""),
            "author": item.get("author", ""),
            "container": item.get("container", ""),
            "published_at": item.get("published_at"),
            "engagement": item.get("engagement") or {},
        },
    }


def normalize_direct_item(platform: str, item: dict[str, Any]) -> dict[str, Any]:
    item_id = str(item.get("item_id") or item.get("id") or "")
    common = {
        "id": item_id,
        "url": item.get("url", ""),
        "date": item.get("published_at"),
        "date_confidence": item.get("date_confidence", "low"),
        "engagement": copy.deepcopy(item.get("engagement") or {}),
        "why_relevant": item.get("why_relevant", ""),
        "evidence_origins": ["chrome-direct"],
        "browser_evidence": evidence_payload(item),
    }
    metadata = item.get("metadata") or {}
    title = item.get("title", "")
    snippet = item.get("snippet") or item.get("body") or ""
    author = item.get("author", "")

    if platform == "weibo":
        return {
            **common,
            "text": "\n\n".join(part for part in (title, snippet) if part),
            "author_handle": author,
        }
    if platform == "xiaohongshu":
        return {
            **common,
            "title": title,
            "desc": snippet,
            "author_name": author,
            "hashtags": metadata.get("hashtags", []),
        }
    if platform == "bilibili":
        return {
            **common,
            "title": title,
            "bvid": item_id,
            "channel_name": author,
            "description": snippet,
            "duration": metadata.get("duration"),
        }
    if platform == "zhihu":
        return {
            **common,
            "title": title,
            "excerpt": snippet,
            "author": author,
            "content_type": metadata.get("content_type", ""),
        }
    if platform == "douyin":
        return {
            **common,
            "text": "\n\n".join(part for part in (title, snippet) if part),
            "author_name": author,
            "hashtags": metadata.get("hashtags", []),
            "duration": metadata.get("duration"),
        }

    # Extra browser-only platforms keep a generic, lossless shape.
    return {
        **common,
        "title": title,
        "snippet": snippet,
        "author": author,
        "container": item.get("container", ""),
        "metadata": copy.deepcopy(metadata),
    }


def tag_engine_items(items: list[dict[str, Any]]) -> list[dict[str, Any]]:
    tagged = []
    for item in items:
        record = copy.deepcopy(item)
        origins = list(record.get("evidence_origins") or [])
        if "last30days-cn" not in origins:
            origins.append("last30days-cn")
        record["evidence_origins"] = origins
        tagged.append(record)
    return tagged


def merge_platform(
    engine_items: list[dict[str, Any]],
    direct_items: list[dict[str, Any]],
    platform: str,
) -> list[dict[str, Any]]:
    merged = tag_engine_items(engine_items)
    positions: dict[tuple[str, str], int] = {}

    for index, item in enumerate(merged):
        key = identity(item)
        if key[1]:
            positions[key] = index

    for raw in direct_items:
        direct = normalize_direct_item(platform, raw)
        key = identity(direct)
        if key[1] and key in positions:
            index = positions[key]
            combined = merge_dict(merged[index], direct)
            origins = list(combined.get("evidence_origins") or [])
            if "chrome-direct" not in origins:
                origins.append("chrome-direct")
            combined["evidence_origins"] = origins
            combined["browser_evidence"] = direct["browser_evidence"]
            merged[index] = combined
        else:
            if key[1]:
                positions[key] = len(merged)
            merged.append(direct)

    return merged


def make_base(engine: dict[str, Any], direct: dict[str, Any]) -> dict[str, Any]:
    result = copy.deepcopy(engine)
    collected_at = direct.get("collected_at", "")
    collected_date = collected_at[:10] if collected_at else ""
    result.setdefault("topic", direct.get("query", ""))
    result.setdefault("range", direct.get("range") or {"from": "", "to": collected_date})
    result.setdefault("generated_at", collected_at)
    result["mode"] = "twinsight-cn-merged"
    for platform in PLATFORMS:
        result.setdefault(platform, [])
    return result


def merge_reports(
    engine: dict[str, Any], direct: dict[str, Any]
) -> dict[str, Any]:
    if not engine and not direct:
        raise ValueError("at least one of --engine or --direct is required")
    validate_direct(direct)

    result = make_base(engine, direct)
    direct_sources = direct.get("items_by_source") or {}

    for platform in PLATFORMS:
        engine_items = result.get(platform) or []
        browser_items = direct_sources.get(platform) or []
        result[platform] = merge_platform(engine_items, browser_items, platform)

    result["direct_search"] = {
        "query": direct.get("query", ""),
        "collected_at": direct.get("collected_at", ""),
        "method": direct.get("method", ""),
        "scope_note": direct.get("scope_note", ""),
        "source_status": copy.deepcopy(direct.get("source_status") or {}),
    }

    source_status: dict[str, Any] = {}
    for platform in PLATFORMS:
        direct_status = (direct.get("source_status") or {}).get(platform)
        engine_error = engine.get(f"{platform}_error")
        if direct_status:
            source_status[platform] = copy.deepcopy(direct_status)
        elif engine_error:
            source_status[platform] = {
                "state": "error",
                "detail": str(engine_error),
            }
        elif result.get(platform):
            source_status[platform] = {
                "state": "success",
                "detail": "last30days-cn returned evidence",
            }
        else:
            source_status[platform] = {
                "state": "skipped",
                "detail": "no evidence provider reported this source",
            }
        source_status[platform]["merged_items"] = len(result.get(platform) or [])

    result["source_status"] = source_status
    return result


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Merge last30days-cn JSON with domestic Chrome evidence."
    )
    parser.add_argument("--engine", help="last30days-cn --emit json path")
    parser.add_argument("--direct", help="domestic direct-search JSON path")
    parser.add_argument(
        "--output",
        default="-",
        help="output path; defaults to stdout",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    if not args.engine and not args.direct:
        print("error: at least one of --engine or --direct is required", file=sys.stderr)
        return 2

    try:
        merged = merge_reports(load_json(args.engine), load_json(args.direct))
    except (OSError, json.JSONDecodeError, ValueError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1

    rendered = json.dumps(merged, ensure_ascii=False, indent=2) + "\n"
    if args.output == "-":
        sys.stdout.write(rendered)
    else:
        Path(args.output).write_text(rendered, encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
