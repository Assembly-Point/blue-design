# Voice chat: speech recognition for the assistant

## Asked

Voice chat for the AI assistant: speech recognition for input (like vvd-photo-metadata), plus the existing speech output. Mic button, interim text, send, and voice replies read aloud.

## Plan

- [x] Study vvd-photo-metadata orville-converse.js and orville-composer.js (lang fr-CA/en-CA, interim results, denied vs network errors, restart)
- [x] packages/audio/src/speech.ts: createRecognizer (typed interim, final, error, end; unsupported state)
- [x] packages/audio/src/useSpeechRecognition.ts: React hook, abort on unmount
- [x] packages/audio/src/SpeechButton.tsx: 44 px button, aria-pressed, listening pulse, hidden-with-explanation when unsupported
- [x] Audio catalog keys Audio.Speech.* in fr and en
- [x] Tests: speech.test.ts (fake SpeechRecognition), useSpeechRecognition.test.tsx
- [x] Demo /design/demo/assistant: mic, interim text, reply toggle through getAudio().narrator
- [x] Changelog line, check-exports ok, tsc ok, build ok, Playwright screenshots in tmp/

## Decisions

- Reused the vvd behaviour: lang from the locale (fr-CA/en-CA), interim results, one sentence per session, not-allowed shown as a message, no-speech ignored.
- Built in packages/audio (owner asked), not in packages/systems. packages/systems/src/assistant/voice.ts already has a second, smaller listen/speak wrapper used by the real assistant UI: not merged here (follow-up).
- Voice replies are off by default.

## Files touched

packages/audio/src/{speech.ts,speech.test.ts,useSpeechRecognition.ts,useSpeechRecognition.test.tsx,SpeechButton.tsx,catalog.ts,index.ts}, apps/site/src/demo/Assistant.tsx, CHANGELOG.md

## Changelog line

The assistant demo has a microphone button: speak a message, see the words appear as you talk, send it, and turn on voice replies to hear answers read aloud. Where the browser has no dictation, the page says so instead of showing a dead button.
fr: La démo de l'assistant a un bouton de micro : parlez, voyez les mots apparaître pendant que vous parlez, envoyez le message, et activez les réponses vocales pour entendre les réponses lues à voix haute. Si le navigateur ne fait pas de dictée, la page l'indique au lieu d'afficher un bouton inactif.

## Retro

Duration: ~25 min; Verified how: vitest packages/audio (35 pass), tsc, npm run build, biome on changed files, check-exports ok, Playwright with stubbed SpeechRecognition (interim, final, reply toggle, no page errors); Wasted time on: none significant; Faster next time: check existing systems/assistant/voice.ts before writing; Perfect? no; Follow-up: real Chrome mic test; French wording review; unify packages/systems assistant voice.ts with packages/audio speech.ts; the real assistant UI (AssistantUI Composer) still uses the old wrapper.
