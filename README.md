# clickshop

Implement exactly the screenshot and nothing else

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://codigo56.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/1f574f5b-ed49-4059-95b3-f9b9393b0be5).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: Lovable commits changes to the branch currently selected in its GitHub integration.

## Branch workflow

- Keep `main` as the integration branch. Do not edit or push directly to it.
- Create one branch per milestone from the latest `main` (for example, `feat/...` or `chore/...`) and select it in Lovable before making changes.
- A Lovable project has one active Git branch at a time. Coordinate branch changes with other collaborators, and switch only after current edits are committed and synchronized.
- When a milestone is ready, open a pull request from its branch to `main`. Review the changes and run the relevant checks before merging.
- Merge without rewriting published history: do not force-push, rebase, amend, or squash commits.
- After merging, switch Lovable back to the updated `main` before creating the next milestone branch.

The repository is private and its current GitHub plan does not allow branch protection. Until that changes, following this process depends on collaborator agreement; a pull request alone does not technically prevent direct pushes to `main`.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
