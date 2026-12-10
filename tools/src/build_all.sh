set -e
cd /home/claude/lp
python3 build.py >/dev/null
python3 build_w2.py >/dev/null
python3 build_help.py >/dev/null
python3 build_pages_w4.py
