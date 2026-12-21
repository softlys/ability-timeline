import argparse
import json
from html import escape
from pathlib import Path

from model import analyze


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    args = parser.parse_args()
    try:
        events = json.loads(args.source.read_text(encoding="utf-8-sig"))
        if not isinstance(events, list):
            raise ValueError("Expected an array")
        rows = analyze(events)
    except (ValueError, OSError) as error:
        parser.error(str(error))

    body = "".join(f"<tr><td>{escape(label)}</td><td>{escape(str(value))}</td></tr>" for label, value in rows)
    page = """<!doctype html><meta charset="utf-8"><title>Ability Timeline</title>
<style>
body{background:#102334;color:#edf6ff;font:18px system-ui;margin:5%% 9%%}
small{color:#61dfbd;letter-spacing:3px}
table{width:100%%;border-collapse:collapse}
td{padding:12px;border-bottom:1px solid #365064}
td:last-child{text-align:right;color:#80ebcd;font-weight:600}
</style><small>OFFLINE REPORT &nbsp; / &nbsp; %d EVENTS</small>
<h1>Ability Timeline</h1><table>%s</table>""" % (len(events), body)
    Path("report.html").write_text(page, encoding="utf-8")
    print("Created report.html")


if __name__ == "__main__":
    main()
