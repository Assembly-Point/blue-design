# Microphone section, microphone subpage and webcam component

## Asked

Audio page: microphone section (loopback or input source, shown on the page, routed to master with reverb), an Audio > Microphone subsection, and a webcam input component. Study Chess/Laser for reuse.

## Plan

- [x] MicInput engine class (meter, loopback, own reverb, to master) + engine.masterInput()
- [x] MicrophonePanel (device, level and waveform, loopback switch, level/reverb/room)
- [x] Audio page section, /audio/microphone page, side panel folder Audio > Audio, Microphone
- [x] Webcam component in @blue-design/ui, /demo/camera page
- [x] @blue-design/core/media (openStream with timeout, listDevices), reused from Chess setup/devices.ts

## Decisions

- Loopback starts off (feedback); meter works with it off, so the mic is also a plain input source.
- Mic has its own convolver, not send A, so its reverb does not depend on the mixer's send settings.
- Webcam lives in @blue-design/ui and hands the MediaStream out via onStream.

## Files touched

packages/core/src/media.ts, packages/audio/src/{mic,MicrophonePanel,engine,catalog,index,core}, packages/ui/src/{Webcam,catalog,index}, apps/site/src/{Microphone,Headings,Audio,nav,router,i18n,demoPages,demo/CameraDemo,demo/routes}, scripts/routes.mjs, stale demo entries in two tests

## Changelog line

Audio now has a microphone: hear yourself through a loopback, see its level, and send it to the master with reverb, on the Audio page and on the new Audio > Microphone page. A new webcam component (with a demo page) previews the camera and takes photos.
fr: L'audio a maintenant un microphone : entendez-vous en boucle de retour, voyez son niveau et envoyez-le au principal avec de la réverbération, sur la page Audio et sur la nouvelle page Audio > Microphone. Un nouveau composant de caméra (avec une page de démo) affiche l'aperçu et prend des photos.

## Retro

Duration: ~25 min; Verified how: tsc, vitest (mic unit test with fake WebAudio), check, build, browser (UI and denied-permission path; real capture is blocked in the browser pane); Wasted time on: stale demo tests from the earlier merge; Faster next time: grep for removed app names; Perfect? no; Follow-up: try with a real mic and camera, and check French wording.
