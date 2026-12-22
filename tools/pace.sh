# Three kinds of player side by side: sh tools/pace.sh
cd "$(dirname "$0")/.."; f() { node tools/pace.js "$@" 2>&1 | grep "ERA\|END\|rror" | sed -E 's/made.*net/net/;s/rp .*share/share/;s/ (load|res|news|third|own|run) [^ ]*//g;s/bill.*rm/rm/'; }
D=$(mktemp -d); f 6 > $D/1 & f 6 wide > $D/2 & f 24 wide 2.5 > $D/3 & wait; for i in 1 2 3; do echo "--- $(echo 'fast player|expands to every region|expands and idles 2.5 hours in every era' | cut -d'|' -f$i)"; cut -c1-220 $D/$i; done
