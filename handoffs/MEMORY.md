# Memory: mistakes already paid for (one line each, under its topic). Add at the bottom.

## Claims

- Never state facts about the owner apps (stack, files, behaviour) without checking the files first: the "your apps are vanilla JS" claim was wrong (2026-12-17).

## URLs

- No # in URLs: use real paths, one index.html per route, real 404 for the rest (2026-12-17).
- Shared index: other sessions stage files in the same working tree, and a plain `git commit` sweeps them in. Commit with an explicit pathspec (`git commit -m msg -- <paths>`) or in your own worktree (2026-12-17).
- Never build or deploy from the shared working tree: node_modules/@apds links into it and picks up other sessions unfinished files (a blank-page deploy, 2026-12-17). Deploy from a clean worktree whose node_modules/@apds points at that worktree.
- git: repo had pull.ff=only, so GitHub Desktop pull failed on diverged main; removed it, pull.rebase=false (merge). If it returns: git config --unset-all pull.ff
- Windows dev servers: start `npx wrangler dev --port <p>` with the background tool and `< /dev/null`; backgrounding it inside a subshell crashed with a libuv assertion. A heredoc to `cat > $VAR/file` with an unset variable waits on stdin and hangs.
