
# Replace all images in chrome for Julius

<p align="center">
<img src="https://raw.githubusercontent.com/robertosousa1/replace-chrome-images-for-julius/master/imgs/04.png" alt="Julius-Rock" />
  
  <br />

> Note.: Extension published in the Chrome Web Store  
</p>

## Development

1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select this folder.

`node scripts/package.mjs` validates the manifest and creates the store ZIP in `dist/`.

## Publishing

Pushing a `v*` tag uploads the extension to the Chrome Web Store, submits it for review and creates a GitHub release. The tag must match `version` in `manifest.json`, and each release needs a higher version than the last one:

```sh
git tag v2.0.0
git push origin v2.0.0
```

### One-time setup

1. In the [Google Cloud Console](https://console.cloud.google.com/), enable the **Chrome Web Store API** in a project, create a service account (no roles needed) and download a JSON key.
2. In the [Developer Dashboard](https://chrome.google.com/webstore/devconsole/), select the publisher that owns the extension, open **Settings**, add the service account email under **Service account** and copy the publisher ID.
3. In the GitHub repository, under **Settings > Secrets and variables > Actions**, create:
   - secret `CWS_SERVICE_ACCOUNT_KEY`: the full content of the JSON key
   - variable `CWS_PUBLISHER_ID`: the publisher ID
4. In the dashboard, fill in the item's **Store listing** and **Privacy** tabs. The Google account needs 2-step verification.

## [](#license):memo: License
This project is under the MIT license. See the [LICENSE](https://github.com/robertosousa1/replace-chrome-images-for-julius/blob/master/LICENSE) for more information.

----------

Made with by Roberto Sousa  👋  [Get in touch!](https://www.linkedin.com/in/robertosousa01/)
