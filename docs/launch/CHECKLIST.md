# Launch checklist

This is a student project, not an official PCCOE product. Some places and details are guesses.

## Prepare the release

- [ ] Review the `launch-pack` branch and its pictures. It changes README.md, docs/launch/ and new picture files in game/share/ only.
- [ ] Ask the game developer to add docs/launch/head-tags.html to game/index.html (the site URL is filled in). The image URL must be public and absolute.
- [ ] Merge the approved launch pack into the release branch when the code owner is ready. The launch-pack author pushes only launch-pack.
- [ ] Keep the commit ID of the last good release in the release notes.

## Put the game on Cloudflare Pages

1. Sign in to Cloudflare and open **Workers & Pages**.
2. Choose **Create application**, then **Pages** and **Connect to Git**. Cloudflare may call the Git option **Import an existing Git repository**.
3. Connect GitHub and allow access to this repository. Choose `madhavzanwar/pccoe-campus-walk`.
4. Choose `main` as the production branch after the code owner has approved the release.
5. For the framework preset, choose **None**.
6. Leave the **Build command** empty. The game has no build step.
7. Set **Build output directory** to `game`. Leave the root directory at the repository root.
8. Choose **Save and Deploy**. Wait for a successful deployment and open the provided `pages.dev` link.
9. Use the **Pages** setup that asks for a build output directory. This guide is for Pages. A Workers screen asking for a Wrangler deploy command is a different setup.
10. Replace https://pccoe-campus-walk.madhavzanwar13.workers.dev in the release writing and share tags with the final HTTPS URL. Ask the game developer to deploy the final tags, then test again.

## Check the public link on a computer

- [ ] Open the public link in Chrome in a fresh tab. Load the game and walk a short distance.
- [ ] Try the scooter, drone and map. Enter and leave a room.
- [ ] Open badminton, table tennis and carrom. Close each game cleanly.
- [ ] Visit Gate 3, underground parking, the drain, canteen, Architecture studio, boys mess, railway and Ganesh Talav.
- [ ] Open Settings and try High and Low graphics.
- [ ] Click once in the game, then check sound on/off and volume. Browser sound may wait for the first tap or click.
- [ ] Use photo mode and save a picture. Check the saved image has no buttons.
- [ ] Check for missing pictures and browser console errors.

## Check two real phones

- [ ] Phone 1 — model, browser and date: ____________________
- [ ] Phone 2 — model, browser and date: ____________________
- [ ] On each phone, open the same public link from a fresh browser tab.
- [ ] Try the left stick, dragging the view, Fast, doors and the mode buttons.
- [ ] Try a sport and return to the campus. Rotate the phone and check the buttons fit.
- [ ] Tap once, then test sound, volume and mute. Try headphones too.
- [ ] Try Low graphics if High is slow. Play for five minutes and check heat and battery use.
- [ ] Take a photo and check it saves. Record any failure with the device and browser version.

## Check WhatsApp sharing

- [ ] Open `https://pccoe-campus-walk.madhavzanwar13.workers.dev/share/cover.jpg` directly. Check the picture and words load.
- [ ] Share the public game link in a private WhatsApp chat.
- [ ] Check the title, description and cover. Read it at the small preview size.
- [ ] Confirm no vlogger, teacher, real face or college logo appears in the picture.
- [ ] If WhatsApp shows an older preview, check the deployed tags and allow time for its cache. Test a fresh shared URL after the game developer updates the image URL.
- [x] The game link is filled in in the posts and in README.md.

## Go back if something breaks

1. Open this Pages project in Cloudflare and select **Deployments**.
2. Find the last successful **production** deployment that you checked.
3. Open its menu and choose **Rollback to this deployment**. Confirm the choice.
4. Open the public production URL on the computer and both phones. Check loading, movement and sound again.
5. Tell the code owner which commit failed. A rollback changes the live deployment; it does not undo Git commits. Ask the code owner to fix or revert the bad code before another production push.

Preview deployments cannot be used as production rollback targets. Save the last good production deployment before launch.

## Checks done for this pack

- Game checks and nine pictures used game source commit `5ee6144`. The Architecture studio picture was refreshed after merging main at `470fe73`. Google Chrome 159.0.8154.112 loaded the game. The ten pictures were captured at High quality with photo mode on, at 1920 × 1080. Each JPG is below 400 KB.
- Walking, scooter mode and drone ascent worked. The big map, badminton, table tennis and carrom opened.
- The library return-book job completed and added 25 game coins. Rain and Night settings changed correctly.
- The cover is 1200 × 630 and below 300 KB. Both icon sizes were checked. The README credits were kept exactly.
- No game source files were edited for this pack. No live deployment, real-phone test, listening test or WhatsApp share test is claimed here.

## Sources and test status

- [Cloudflare: deploy a static HTML site](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/)
- [Cloudflare: rollbacks](https://developers.cloudflare.com/pages/configuration/rollbacks/)
- This pack does not deploy the site or change game/index.html.
- The live-site, sound listening, two-phone and WhatsApp checks above must be completed by the release owner on the final public link.
