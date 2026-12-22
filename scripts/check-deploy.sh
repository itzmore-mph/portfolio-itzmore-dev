#!/usr/bin/env bash
# Checks a deployed copy of the site from outside, signed out.
# Usage: scripts/check-deploy.sh https://<project>.netlify.app
#        scripts/check-deploy.sh https://itzmore.dev
# Exits non-zero if any check fails.
set -u
BASE="${1:?usage: scripts/check-deploy.sh <base-url>}"
BASE="${BASE%/}"
fail=0

check() { # description, expected, actual
  if [ "$2" = "$3" ]; then printf 'ok    %s\n' "$1"; else printf 'FAIL  %s (expected %s, got %s)\n' "$1" "$2" "$3"; fail=1; fi
}
status() { curl -s -o /dev/null -m 20 -w '%{http_code}' "$BASE$1"; }
redirect() { curl -s -o /dev/null -m 20 -w '%{http_code} %{redirect_url}' "$BASE$1"; }

for p in / /projects/ /projects/laimer/ /projects/body-intelligence/ /projects/pitch-control/ \
         /projects/blindside/ /projects/scouting/ /projects/opticalpitch/ /experience/ /writing/ \
         /about/ /impressum/ /privacy/ /cv.pdf /og/default.png /robots.txt /sitemap-index.xml \
         /brand/statsbomb-logo.png /favicon.svg; do
  check "200 $p" 200 "$(status "$p")"
done

check "404 for unknown path" 404 "$(status /does-not-exist/)"
check "404 page content" 1 "$(curl -s -m 20 "$BASE/does-not-exist/" | grep -c 'Page not found' | tr -d ' ' | sed 's/[1-9][0-9]*/1/')"

check "/impressum redirects" "301 $BASE/impressum/" "$(redirect /impressum)"
check "/privacy redirects" "301 $BASE/privacy/" "$(redirect /privacy)"
check "old CV URL redirects" "301 $BASE/cv.pdf" \
  "$(redirect /__l5e/assets-v1/9114b34f-cc6d-4cf1-a01e-0ecd023b1cd1/CV_Moritz-Philipp-Haaf.pdf)"

check "CV is a PDF" "application/pdf" "$(curl -s -o /dev/null -m 20 -w '%{content_type}' "$BASE/cv.pdf")"

headers="$(curl -sI -m 20 "$BASE/")"
for h in "content-security-policy: frame-ancestors 'none'" "x-content-type-options: nosniff" \
         "referrer-policy: strict-origin-when-cross-origin"; do
  check "header $h" 1 "$(printf '%s' "$headers" | tr 'A-Z' 'a-z' | grep -c "$h" | sed 's/[1-9][0-9]*/1/')"
done

# Fonts are cached for a year; HTML is not.
check "font cache header" 1 "$(curl -sI -m 20 "$BASE/fonts/source-sans-3-normal-400-700-latin.woff2" | tr 'A-Z' 'a-z' | grep -c 'max-age=31536000' | sed 's/[1-9][0-9]*/1/')"

# The "Powered by Netlify" badge is switched off in the project settings. If Netlify
# injects its script again, the CSP blocks it and every page logs console errors.
check "no Netlify badge script" 0 "$(curl -s -m 20 "$BASE/" | grep -c '/.netlify/scripts/hud' | tr -d ' ')"

# Every built asset referenced by the homepage loads.
for a in $(curl -s -m 20 "$BASE/" | grep -oE '/_astro/[^"'"'"' ,]+' | sort -u); do
  check "200 $a" 200 "$(status "$a")"
done

exit $fail
