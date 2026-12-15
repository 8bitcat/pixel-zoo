# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Frostline Angler har bara en variant.
#   . ios-linux/variant.sh [frostline]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-frostline}
case "$VARIANT" in
  frostline) APPNAMN=Frostline; BUNDLE=io.eightbitcat.frostlineangler; APPID=6846837547; NAMN="Frostline Angler"; SCHEMA=frostline ;;
  *) echo "okänd variant «$VARIANT» (frostline)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
