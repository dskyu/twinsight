import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts" / "merge_cn.py"


class MergeCnTests(unittest.TestCase):
    def run_merge(self, engine=None, direct=None):
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            command = [sys.executable, str(SCRIPT)]
            if engine is not None:
                engine_path = tmp_path / "engine.json"
                engine_path.write_text(
                    json.dumps(engine, ensure_ascii=False), encoding="utf-8"
                )
                command.extend(["--engine", str(engine_path)])
            if direct is not None:
                direct_path = tmp_path / "direct.json"
                direct_path.write_text(
                    json.dumps(direct, ensure_ascii=False), encoding="utf-8"
                )
                command.extend(["--direct", str(direct_path)])
            completed = subprocess.run(
                command,
                check=True,
                capture_output=True,
                text=True,
            )
            return json.loads(completed.stdout)

    def test_direct_only_maps_platform_fields_and_status(self):
        direct = {
            "query": "AI陪伴",
            "collected_at": "2026-07-26T12:00:00+08:00",
            "method": "daily-chrome-search",
            "source_status": {
                "douyin": {"state": "success", "selected_items": 1},
                "weibo": {"state": "blocked", "detail": "login required"},
            },
            "items_by_source": {
                "douyin": [
                    {
                        "item_id": "123",
                        "title": "需要主动消息和永久记忆",
                        "url": "https://www.douyin.com/video/123",
                        "author": "作者",
                        "published_at": "7月14日",
                        "date_confidence": "platform_display_no_year",
                        "engagement": {"card_count": "11.5万"},
                        "metadata": {"duration": "00:43"},
                    }
                ]
            },
        }

        merged = self.run_merge(direct=direct)

        self.assertEqual(merged["topic"], "AI陪伴")
        self.assertEqual(merged["douyin"][0]["id"], "123")
        self.assertEqual(merged["douyin"][0]["author_name"], "作者")
        self.assertEqual(merged["douyin"][0]["duration"], "00:43")
        self.assertEqual(
            merged["douyin"][0]["browser_evidence"]["level"], "search_card"
        )
        self.assertEqual(merged["source_status"]["weibo"]["state"], "blocked")

    def test_duplicate_id_keeps_engine_text_and_adds_browser_evidence(self):
        engine = {
            "topic": "AI陪伴",
            "range": {"from": "2026-06-27", "to": "2026-07-26"},
            "generated_at": "2026-07-26T00:00:00Z",
            "mode": "full",
            "bilibili": [
                {
                    "id": "BV1ABC",
                    "bvid": "BV1ABC",
                    "title": "已有标题",
                    "description": "来自引擎的较长详情摘要",
                    "url": "https://www.bilibili.com/video/BV1ABC/?spm_id=tracking",
                    "engagement": {"views": 100},
                }
            ],
        }
        direct = {
            "query": "AI陪伴",
            "collected_at": "2026-07-26T12:00:00+08:00",
            "source_status": {"bilibili": {"state": "success"}},
            "items_by_source": {
                "bilibili": [
                    {
                        "item_id": "BV1ABC",
                        "title": "搜索卡片标题",
                        "url": "https://www.bilibili.com/video/BV1ABC/",
                        "author": "UP主",
                        "published_at": "07-20",
                        "engagement": {"danmaku": "23"},
                    }
                ]
            },
        }

        merged = self.run_merge(engine=engine, direct=direct)
        item = merged["bilibili"][0]

        self.assertEqual(len(merged["bilibili"]), 1)
        self.assertEqual(item["title"], "已有标题")
        self.assertEqual(item["description"], "来自引擎的较长详情摘要")
        self.assertEqual(item["channel_name"], "UP主")
        self.assertEqual(item["engagement"], {"views": 100, "danmaku": "23"})
        self.assertEqual(
            item["evidence_origins"], ["last30days-cn", "chrome-direct"]
        )

    def test_browser_only_platform_is_preserved(self):
        direct = {
            "query": "AI陪伴",
            "collected_at": "2026-07-26T12:00:00+08:00",
            "source_status": {"tieba": {"state": "success"}},
            "items_by_source": {
                "tieba": [
                    {
                        "item_id": "10884409298",
                        "title": "虚拟陪伴服务讨论",
                        "url": "https://tieba.baidu.com/p/10884409298?fr=search",
                        "author": "吧友",
                        "container": "人工智能吧",
                        "snippet": "搜索卡片摘要",
                        "engagement": {"comments": "122"},
                    }
                ]
            },
        }

        merged = self.run_merge(direct=direct)

        self.assertEqual(len(merged["tieba"]), 1)
        self.assertEqual(merged["tieba"][0]["container"], "人工智能吧")
        self.assertEqual(merged["source_status"]["tieba"]["merged_items"], 1)

    def test_invalid_direct_contract_fails_without_extra_dependencies(self):
        direct = {
            "query": "AI陪伴",
            "collected_at": "2026-07-26T12:00:00+08:00",
            "source_status": {"douyin": {"state": "unknown"}},
            "items_by_source": {},
        }

        with tempfile.TemporaryDirectory() as tmp:
            direct_path = Path(tmp) / "invalid.json"
            direct_path.write_text(
                json.dumps(direct, ensure_ascii=False), encoding="utf-8"
            )
            completed = subprocess.run(
                [sys.executable, str(SCRIPT), "--direct", str(direct_path)],
                capture_output=True,
                text=True,
            )

        self.assertEqual(completed.returncode, 1)
        self.assertIn("source_status.douyin.state is invalid", completed.stderr)


if __name__ == "__main__":
    unittest.main()
