# dl/ — what the apps read

Each folder holds one small JSON that the installed app fetches.

`dl/<app>/app-version.json`

| field | meaning |
| --- | --- |
| `latestVersionCode` | newest published versionCode; the app shows "تتوفر نسخة جديدة" when its own code is lower |
| `minVersionCode` | the oldest code still allowed to run; lower than this the app asks for the update before continuing |
| `message` | the Arabic sentence shown with the notice |
| `downloadUrl` | where the notice sends the teacher (the downloads page, with the app's anchor) |
| `date` | the build date of the published APK, `YYYY-MM-DD`. Written from the APK file's own time by `scripts/publish-version.py`, never by hand |

`downloads.html` reads `date` for the "Updated / تاريخ التحديث" line, so that date follows the build on its own.

Publishing an APK:

```
python3 scripts/publish-version.py school /path/SchoolNotebook-0.10.78-vc182.apk --version-code 182
```

`dl/noor/version.json` belongs to the Noor extension and is not touched by that script.
