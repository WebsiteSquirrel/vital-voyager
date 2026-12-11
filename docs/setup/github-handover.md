# Hand Over the GitHub Repo

Two ways to give the client the code. Pick one.

| | Option 1: Add as collaborator | Option 2: Transfer ownership |
|---|---|---|
| Who owns the repo | You | The client |
| Best for | Ongoing work together | Full handover |

## Option 1: Add the client as a collaborator

The easiest way. You keep the repo, the client gets access.

1. Open the repo on GitHub → **Settings**.
2. Open **Collaborators and teams** (or **Collaborators** for a personal repo).
3. Click **Add people** and enter the client's GitHub username or email.
4. Choose the **Admin** role (organization repos only; personal repos give collaborators write access).
5. The client accepts the email invitation.

Nothing else changes. Webflow Cloud keeps deploying as before.

## Option 2: Transfer ownership to the client

The client fully owns the repo.

**Before you start**

- Push any local changes (docs, SQL) so nothing is left behind.
- The client must **not** already have a repo named `vital-voyager`.
- You need admin access to the repo.

**Steps**

1. Open the repo on GitHub → **Settings**.
2. Scroll to the **Danger Zone** → click **Transfer**.
3. Enter the client's GitHub username or organization.
4. Type the repo name to confirm → **I understand, transfer this repository**.
5. If transferring to a person, they accept the email invite (it expires after **1 day**). If transferring to an organization, you need permission to create repos in it.
6. Optional: ask the client to add you back as a collaborator.

**What moves with it**

- ✅ Code, history, issues and pull requests
- ✅ Webhooks, secrets and deploy keys
- ✅ Old links and `git push` / `git pull` redirect automatically

Update your local copy to the new address:

```bash
git remote set-url origin https://github.com/CLIENT-NAME/vital-voyager.git
```

::: warning Check Webflow Cloud after a transfer
Webflow Cloud deploys through a GitHub app connection. After the transfer, **push a small change and check that it deploys.**

If it doesn't:

1. The client opens the app in **Webflow Cloud**.
2. They install or allow the **Webflow GitHub app** on their GitHub account.
3. They reconnect the app to the repo and the same branch.

Environment variables are stored in Webflow Cloud, so they don't need to be re-entered.
:::

Sources: GitHub docs on [transferring a repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository) and [managing access](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/managing-teams-and-people-with-access-to-your-repository).
