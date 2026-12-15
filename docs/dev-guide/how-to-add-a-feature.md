# How to add a feature

1. **Issue.** Open an issue with the matching template and write acceptance criteria.
2. **Branch.** Create `feature/<issue-number>-<short-name>` from `dev`.
3. **Page.** Add `src/pages/<Name>Page.tsx` (default export). Register it in `src/App.tsx`:
   ```tsx
   <Route path="/my-page" element={<MyPage />} />
   ```
4. **Menu.** Add a `BasszButton` to `MainPage.tsx` if the page should be reachable from the menu.
   Keep unfinished pages disabled (`disabled={true}`, route commented out).
5. **Content.** Put changing content in `src/assets/data/<name>.json` and its interface in `src/types/types.ts`.
   Update [data-model.md](../data-model.md).
6. **Check.** `npm run lint` and `npm run build`, then look at the page on desktop and phone width.
7. **Docs.** Update [features.md](../features.md) (and an ADR in `docs/architecture` if you made an architectural decision).
8. **Pull request.** Open a PR into `dev` with the template and `Closes #N`.
