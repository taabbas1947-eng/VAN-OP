# VAN Systems Access Design Handoff, 6 December 2026

System level work, kept apart from PD. Read this first when the access design work resumes.

## 1. Status

The access design is in review. Nothing is built or changed in any app. The review page compares how access works today in the platform, O2S and C2M, lists what an ERP needs, and proposes a model with 4 decisions.

Review page: https://claude.ai/artifact/1kksMRWTayjpmxRCx16MdD (public page with comment threads).

## 2. Tahir's answers so far (5 December 2026)

| Line in "To confirm" | Tahir's answer | State |
|---|---|---|
| Scope levels | Company, plant, head office, department, warehouse, and authority and approval level | 2 questions asked and not answered: is head office its own level, and is authority and approval level kept apart from scope as an approval limit. Page not changed. |
| HRMS as source of people | Yes. HRMS is to be the centre for policy, attendance, payroll computation and HR data | Recorded on the page. The Dropbox HR folder and the HRMS were not read. |
| Second approval of an access change | Best practice, kept simple; keep the possibility, based on the sensitivity and confidentiality of the role and access level | Recorded on the page. Open: which roles are sensitive, and who approves. |
| Option C (identity product) | Asked what it means | Explained in the thread. Page not changed. |
| O2S role count | Check now | Not done: the live database was not reachable. |
| C2M audit check | Do the full check | Not done: the code was not reachable. |

## 3. VAN ERP findings (from Tahir's screenshot)

The screenshot showed 1 user's Roles and Permissions tab in the VAN ERP (van.sowaanerp.com).

- About 54 roles are listed and this user holds about 35. Counted from the picture; recount from the ERP.
- Most modules have a User role and a Manager role.
- A Role Profile field gives a named set of roles in 1 step. It was empty for this user.
- Allow Modules and Module Profile form a second layer that decides which modules a user sees.
- The module list includes "ERPNext Integrations", "Sowaan Hr" and "Sowaanerp Subscription". This points to the ERP being built on ERPNext. Not confirmed.
- This user holds Accounts Manager, Purchase Manager, Stock Manager, Auditor and System Manager together. The screen shows no check that stops such a mix.
- Not yet seen: per-document rights per role, limits by company, warehouse or department, and approval workflows.

These findings were not added to the review page. Tahir has not asked for that.

## 4. What is needed to go further

- The VAN ERP: screenshots or exports of the role permission pages for 2 or 3 roles, and the user permission list. Or a reachable browser with Tahir signed in.
- The live O2S database, to count O2S roles (read only).
- The C2M code, for the full audit check (read only).
- The Dropbox HR folder and the HRMS, for HR background.

## 5. Next steps

1. Get Tahir's answers to the 2 scope questions.
2. Run the O2S role count and the C2M audit check once the computer is reachable, and update the page with the results and the date.
3. Read the ERP role permissions when available, and ask Tahir whether the findings go on the page.
4. Database design is the phase after the model is agreed.
