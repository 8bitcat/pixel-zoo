# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Pixel Zoo har bara en variant.
#   . ios-linux/variant.sh [pixelzoo]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-pixelzoo}
case "$VARIANT" in
  pixelzoo) APPNAMN=PixelZoo; BUNDLE=io.eightbitcat.pixelzoo; APPID=6847596953; NAMN="Pixel Zoo"; SCHEMA=pixelzoo ;;
  *) echo "okänd variant «$VARIANT» (pixelzoo)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
