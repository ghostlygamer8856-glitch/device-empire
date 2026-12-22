# Device Empire

A 3D idle tycoon game for phones and computers. Start broke in a garage, put devices together by hand, and grow a tech company from flip phones to the far future.

Rival companies are parodies. Every person and event in the game is made up.

Open `index.html` to play; there is no build step. GitHub Pages serves this folder. `tools/` holds the test scripts.

Old saves are converted when they load (`js/saves.js`). After changing the save format, run `node tools/saves.js`.

`home/` is the homepage. `js/comments.js` holds what people say under each post on Yapper; `node tools/talk.js` lists posts that have none of their own.

## Windows app
`desktop/` is a small Electron app that runs the game from local files. It compares `version.json` on the website with its own copy, downloads the files that changed, checks each one, and switches over when the player takes a break. So run `node tools/version.js` before every push, or the Windows app will not see the update. A new installer is only needed when something in `desktop/` changes: `desktop/build.sh BUILD_FOLDER`, then put it on the `windows` branch, which holds only the installer (GitHub allows files up to 100 MB).
