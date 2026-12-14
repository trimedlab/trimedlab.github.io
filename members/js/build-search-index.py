#!/usr/bin/env python3
"""Build search-index.json from current TriMED site pages and member documents."""

import json
import re
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SKIP_TAGS = {"script", "style", "noscript", "svg"}
HEADINGS = {"h1", "h2", "h3", "h4"}
PAGES = [
    ("index.html", "Home", "index.html"),
    ("team.html", "Team", "team.html"),
    ("members.html", "Members", "members.html"),
]


def clean(text):
    return re.sub(r"\s+", " ", text).strip()


class PageIndexer(HTMLParser):
    def __init__(self, page_name, page_file):
        super().__init__(convert_charrefs=True)
        self.page_name = page_name
        self.page_file = page_file
        self.skip = 0
        self.chunks = []
        self.title = page_name
        self.anchor = ""
        self.buf = []
        self.heading_buf = None
        self.member_title = None
        self.in_member = 0
        self.member_anchor = ""
        self.capture_member_name = False
        self.member_name_buf = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in SKIP_TAGS:
            self.skip += 1
            return
        if self.skip:
            return
        classes = attrs.get("class", "")
        if tag == "div" and "team-member" in classes.split():
            self.flush()
            self.in_member += 1
            self.member_title = None
            self.member_anchor = ""
            self.member_name_buf = []
        if self.in_member and tag == "h4":
            self.capture_member_name = True
            self.member_name_buf = []
        if self.in_member and attrs.get("id") and not self.member_anchor:
            self.member_anchor = attrs["id"]
        if attrs.get("id") and tag in {"section", "div", "h1", "h2", "h3", "article"} and not self.in_member:
            self.anchor = attrs["id"]
        if tag in HEADINGS and not self.in_member:
            self.flush()
            self.heading_buf = []
            if attrs.get("id"):
                self.anchor = attrs["id"]

    def handle_endtag(self, tag):
        if tag in SKIP_TAGS and self.skip:
            self.skip -= 1
            return
        if self.skip:
            return
        if self.capture_member_name and tag == "h4":
            self.capture_member_name = False
            name = clean("".join(self.member_name_buf))
            if name:
                self.member_title = name
        if self.heading_buf is not None and tag in HEADINGS and not self.in_member:
            heading = clean("".join(self.heading_buf))
            if heading:
                self.title = heading
            self.heading_buf = None
        if tag == "div" and self.in_member:
            # closed later by depth; member cards are one div.team-member
            pass

    def handle_data(self, data):
        if self.skip:
            return
        if self.capture_member_name:
            self.member_name_buf.append(data)
        if self.heading_buf is not None:
            self.heading_buf.append(data)
        self.buf.append(data)
        if sum(len(x) for x in self.buf) > 900:
            self.flush(keep_title=True)

    def flush(self, keep_title=False):
        text = clean("".join(self.buf))
        self.buf = []
        if len(text) < 2:
            return
        title = self.member_title or self.title or self.page_name
        anchor = self.member_anchor or self.anchor
        url = self.page_file + (("#" + anchor) if anchor else "")
        self.chunks.append({
            "title": title[:140],
            "page": self.page_name,
            "url": url,
            "text": text[:1800],
        })

    def close_member_if_needed(self):
        pass


def index_html(path, page_name, page_file):
    parser = PageIndexer(page_name, page_file)
    raw = path.read_text(encoding="utf-8")
    # Track team-member div depth so a card flushes as one chunk.
    parser.feed(raw)
    parser.flush()
    return parser.chunks


class MemberAwareIndexer(PageIndexer):
    def __init__(self, page_name, page_file):
        super().__init__(page_name, page_file)
        self.div_depth_in_member = 0

    def handle_starttag(self, tag, attrs):
        attrs_d = dict(attrs)
        if self.in_member and tag == "div":
            self.div_depth_in_member += 1
        if tag in SKIP_TAGS:
            self.skip += 1
            return
        if self.skip:
            return
        classes = attrs_d.get("class", "")
        if tag == "div" and "team-member" in classes.split():
            self.flush()
            self.in_member = 1
            self.div_depth_in_member = 1
            self.member_title = None
            self.member_anchor = ""
            self.member_name_buf = []
            if attrs_d.get("id"):
                self.member_anchor = attrs_d["id"]
            return
        if self.in_member and tag == "h4":
            self.capture_member_name = True
            self.member_name_buf = []
        if self.in_member and attrs_d.get("id"):
            self.member_anchor = attrs_d["id"]
        if not self.in_member and attrs_d.get("id") and tag in {"section", "div", "article", "form"}:
            if self.buf:
                self.flush()
            self.anchor = attrs_d["id"]
        if tag in HEADINGS and not self.in_member:
            self.flush()
            self.heading_buf = []
            if attrs_d.get("id"):
                self.anchor = attrs_d["id"]

    def handle_endtag(self, tag):
        if tag in SKIP_TAGS and self.skip:
            self.skip -= 1
            return
        if self.skip:
            return
        if self.capture_member_name and tag == "h4":
            self.capture_member_name = False
            name = clean("".join(self.member_name_buf))
            if name:
                self.member_title = name
        if self.heading_buf is not None and tag in HEADINGS and not self.in_member:
            heading = clean("".join(self.heading_buf))
            if heading:
                self.title = heading
            self.heading_buf = None
        if self.in_member and tag == "div":
            self.div_depth_in_member -= 1
            if self.div_depth_in_member <= 0:
                self.flush()
                self.in_member = 0
                self.member_title = None
                self.member_anchor = ""
                self.div_depth_in_member = 0


def index_html(path, page_name, page_file):
    parser = MemberAwareIndexer(page_name, page_file)
    parser.feed(path.read_text(encoding="utf-8"))
    parser.flush()
    return parser.chunks


def md_title(text, fallback):
    for line in text.splitlines():
        if line.startswith("#"):
            return clean(line.lstrip("# "))
    return fallback


def index_markdown():
    rows = []
    for path in sorted((ROOT / "members").rglob("*.md")):
        rel = path.relative_to(ROOT).as_posix()
        raw = path.read_text(encoding="utf-8")
        title = md_title(raw, path.name)
        parts = re.split(r"\n(?=#{1,3} )", raw)
        for part in parts:
            text = clean(re.sub(r"[#*_`>\[\]()]", " ", part))
            if len(text) < 8:
                continue
            heading = md_title(part, title)
            rows.append({
                "title": heading[:140],
                "page": rel,
                "url": rel,
                "text": text[:1800],
            })
    return rows


def main():
    rows = []
    for filename, page_name, page_file in PAGES:
        rows.extend(index_html(ROOT / filename, page_name, page_file))
    rows.extend(index_markdown())
    out = ROOT / "search-index.json"
    out.write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"wrote {len(rows)} chunks to {out}")


if __name__ == "__main__":
    main()
