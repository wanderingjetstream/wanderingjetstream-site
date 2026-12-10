# Postlet on wanderingjetstream.com: launch day and upkeep

Postlet's pages live at `https://wanderingjetstream.com/postlet/`. There is no separate
domain. The old `/wayword/` addresses forward to `/postlet/` and stay in place, because the
app as built still writes `/wayword/c/` and `/wayword/r/` links.

## Launch day (when Apple releases 1.0)

From the repo root:

```sh
python3 tools/launch.py --check          # shows what is still "Coming soon"
python3 tools/launch.py --live           # swaps it for "Get Postlet on the App Store"
git commit -am "Postlet is live" && git push
```

Add the campaign token whenever you have it (App Store Connect > Apps > App Analytics >
Acquisition > Campaigns shows the provider token). It can go in before or after launch:

```sh
python3 tools/launch.py --pt <token>
git commit -am "Add App Store campaign token" && git push
```

The script recomputes the course and report pages' Content-Security-Policy hashes itself.
Both commands are safe to run twice.

## App Store Connect fields that point here

| Field | Value |
|---|---|
| Support URL | `https://wanderingjetstream.com/postlet/help/` |
| Marketing URL | `https://wanderingjetstream.com/postlet/` |
| Privacy Policy URL | `https://wanderingjetstream.com/postlet/privacy/` |

## Universal links

`/.well-known/apple-app-site-association` lists `CP27297B5W.com.wanderingjetstream.wayword`
for `/postlet/c`, `/postlet/r` and the same paths under `/wayword/`. The `.nojekyll` file at
the root is what lets GitHub Pages serve `.well-known`. If the rename PR changes the bundle
id, change `appIDs` here to match before submitting. Check after any change:

```sh
curl -sI https://wanderingjetstream.com/.well-known/apple-app-site-association
# 200, content-type: application/json, no "location:" header
```

## Rebuilding the pages

`tools/src/` holds the scripts that generated every `/postlet/` page (`build_all.sh` runs
them in order; `check.py` checks links, overflow and outside requests with Playwright). They
read the app repo's Help and word lists, so they expect a checkout of
`wanderingjetstream/wayword` and were written for the session that built the site; adjust
the paths at the top of each before reusing them. The example courses are defined in
`tools/src/examples_data.py`.
