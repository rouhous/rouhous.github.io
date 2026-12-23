#!/usr/bin/env python3
"""Update dl/<app>/app-version.json from the APK that was just published.

    python3 scripts/publish-version.py school /path/SchoolNotebook-0.10.78-vc182.apk --version-code 182

Writes:
  latestVersionCode  the code given on the command line (or read from the APK name/versionCode if omitted)
  date               the APK file's own build time (mtime) as YYYY-MM-DD in Asia/Muscat

downloads.html reads "date" for the "Updated / تاريخ التحديث" line, so the date on the site
follows the build automatically. Never edit that date by hand.
"""
import argparse, json, os, re, sys, datetime
try:
    from zoneinfo import ZoneInfo
    TZ = ZoneInfo("Asia/Muscat")
except Exception:
    TZ = datetime.timezone(datetime.timedelta(hours=4))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("app", help="dl/<app> folder, e.g. school, daftar, mx, rihlati")
    ap.add_argument("apk", help="path to the published APK")
    ap.add_argument("--version-code", type=int, default=None)
    ap.add_argument("--min-version-code", type=int, default=None)
    ap.add_argument("--download-url", default=None)
    ap.add_argument("--root", default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    a = ap.parse_args()

    path = os.path.join(a.root, "dl", a.app, "app-version.json")
    if not os.path.exists(path):
        sys.exit(f"no such version file: {path}")
    data = json.load(open(path, encoding="utf-8"))

    code = a.version_code
    if code is None:
        m = re.search(r"vc(\d+)", os.path.basename(a.apk))
        if m:
            code = int(m.group(1))
    if code is not None:
        data["latestVersionCode"] = code
    if a.min_version_code is not None:
        data["minVersionCode"] = a.min_version_code
    if a.download_url:
        data["downloadUrl"] = a.download_url

    stamp = datetime.datetime.fromtimestamp(os.path.getmtime(a.apk), TZ)
    data["date"] = stamp.strftime("%Y-%m-%d")

    open(path, "w", encoding="utf-8").write(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    print(f"{path}: latestVersionCode={data.get('latestVersionCode')} date={data['date']}")

if __name__ == "__main__":
    main()
