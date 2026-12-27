# Platform research record, 27 December 2026

Owner: Tahir. Written by the PLATFORM session of 21 to 27 December 2026, before its chat was closed.

This file keeps what was read, what it said, how sure it is and where it was read, so nobody has to repeat the work.
What VAN decided is in `PLATFORM-DESIGN.md` and `ACCESS-MODEL.md`. The drawn design is
`design/VAN-Platform-Design-DRAFT-27-Dec-2026.html`. Nothing here is a ruling.

**How sure.** Makers' documents describe their own products; they are not independent proof. "Read" means the page was
opened on 27 Dec 2026, in most cases through a reader that returns extracts. "Our reading" is a judgement, not a source.

---

## 1. Are the shared services right? (test of the first list of 9)

**Answer: half right.** Apps plus shared services do not make an ERP. A common core for stock and money was missing.

Method: a deep research run (23 claims confirmed, 2 refuted, 3 checks on each), then the services one by one, then the
research on building in house, by separate readers.

| First list | Result | Why |
|---|---|---|
| People and access | stands | Roles made of duties; rules on duties 1 person must not hold together (Microsoft) |
| Master lists | stands | 1 central record for each person or firm (SAP, Microsoft). The lists must also work as accounting codes |
| Approvals | stands | 1 engine, each app sets its own rules; stand-ins (Microsoft, Oracle, Odoo) |
| Record of events | becomes 2 | Audit trail (proof, never edited) and business events (what the next app acts on) are separate at Microsoft, SAP and Oracle |
| Documents | stands | Attached to the record they prove |
| Messages | stands | |
| Connections | stands | No app opens another app's tables |
| Agent service | stands | Own identity, a responsible person, never more rights than the person helped, a person approves high-impact actions (Microsoft, SAP, Oracle, Workday, OWASP, NIST) |
| Calculation tool | leaves the list | Costing sits inside 1 app everywhere. It stays a shared tool of product development and QMS |

**Added:** company settings (company, plant, numbering, units, currency, months), reports, timed jobs. Total 12.
**Not made a service yet:** tax (it belongs with Finance) and custom fields.

**The common core.** What the deep research confirmed:

| Finding | Sure? |
|---|---|
| SAP, Oracle, Dynamics 365, ERPNext and Odoo all have a financial core that daily documents feed | high |
| Daily documents become balanced entries through 1 shared process; each module sets its own rules | high |
| A stock ledger with a defined link to the accounts is needed. The timing is a choice: each movement, invoice or closing | high |
| 1 list of accounts and shared codes (department, product, customer) join the lists to the ledger | high |
| Each company needs its own set of books; a tag on a record cannot replace a company | medium, 1 maker |
| Number series are set centrally, for each company or unit | medium, 1 maker |
| A costing app should not keep a cost record apart from the accounts for ever | medium, 1 maker |
| Posted entries are reversed, not edited | medium |
| Many modules on 1 server and 1 database works (Odoo) | medium |
| Order of building: company, accounts and codes, numbers and lists first; then posting rules and stock ledger; then buying, stores, finance | low, reasoning only |

**Refuted, do not repeat:** that ERPNext's ledger can only ever be added to (repair tools can rebuild rows); that Odoo has
nothing outside its modules.

**Main sources**
- SAP Universal Journal: https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/651d8af3ea974ad1a4d74449122c620e/523b8a55559ad007e10000000a44538d.html
- SAP S/4HANA Cloud feature description: https://help.sap.com/doc/7c9e0bbbd1664c2581b2038a1c7ae4b3/2602.500/en-US/FSD_CE2602.pdf
- SAP agent reference architecture: https://architecture.learning.sap.com/docs/ref-arch
- Microsoft ledger and subledgers: https://learn.microsoft.com/en-us/dynamics365/finance/general-ledger/ledger-subledger
- Microsoft financial dimensions: https://learn.microsoft.com/en-us/dynamics365/finance/general-ledger/financial-dimensions
- Microsoft number sequences: https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/fin-ops/organization-administration/number-sequence-overview
- Microsoft workflow: https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/fin-ops/organization-administration/overview-workflow-system
- Microsoft role-based security: https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/sysadmin/role-based-security
- Microsoft business events: https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/business-events/home-page
- Microsoft agent identities: https://learn.microsoft.com/en-us/entra/agent-id/agent-owners-sponsors-managers
- Oracle Subledger Accounting: https://docs.oracle.com/en/cloud/saas/financials/26a/fausl/using-subledger-accounting.pdf
- Oracle common features: https://docs.oracle.com/en/cloud/saas/supply-chain-and-manufacturing/26c/faicf/implementing-common-features-for-scm.pdf
- ERPNext ledgers: https://docs.frappe.io/erpnext/how-transactions-affect-the-ledger and https://docs.frappe.io/erpnext/immutable-ledger-in-erpnext.md
- Odoo stock value: https://www.odoo.com/documentation/20.0/applications/finance/accounting/get_started/inventory_valuation.html
- Odoo architecture: https://www.odoo.com/documentation/19.0/developer/tutorials/server_framework_101/01_architecture.html
- OWASP on agents: https://genai.owasp.org/llmrisk/llm062025-excessive-agency/
- NIST AI framework: https://airc.nist.gov/airmf-resources/airmf/5-sec-core/

---

## 2. Building an ERP in house: what the evidence says

VAN's ruling of 8 Dec 2026 stands: own ERP, own code. This is what the plan has to answer.

| Finding | Source | Strength |
|---|---|---|
| Own ERP is a credible choice for a smaller firm (agri-food) | Poba-Nzaou and Raymond, https://aisel.aisnet.org/ecis2009/324 | 1 case, abstract. Covers the choice, not years of upkeep |
| It pays most where the work is special to the firm; it need not cover everything | Olsen and Sætre 2007, https://doi.org/10.1108/14637150710752290 | cases, abstract |
| In house was easier to adopt and fitted better, yet managers preferred the package for joining branches | Azanha 2017, https://doi.org/10.20985/1980-5160.2017.v12n2.1012 | 1 firm, abstract |
| A clear success had an IT team of 11; another firm's overloaded team could not fix a critical fault | Talalay 2019, https://www.regents.ac.uk/sites/default/files/2019-11/RWP1907%20Talalay%20M.pdf | read; the author was the consultant |
| Few claimed success factors have been tested | Ram and Corkindale 2014, https://doi.org/10.1108/bpmj-11-2012-0127 | review, abstract |
| Building in steps is not proven better than all at once | https://doi.org/10.1201/1078/43205.20.3.20030601/43075.8 | surveys of bought systems |
| Replace an old system gradually; start as 1 well-divided system | Fowler, https://martinfowler.com/bliki/StranglerFigApplication.html | expert opinion |
| Save an event together with the data; receivers must accept a repeat | https://microservices.io/patterns/data/transactional-outbox.html | pattern guide |

**No study was found** of a very small team keeping its own full ERP, ledger included, for years. No study was found on
running 2 systems side by side.

**8 conditions the reader set for building it (our reading):**
1. At least 2 people can run, fix and restore the system.
2. 1 modular system, 1 owner for each record, apps use agreed doors only.
3. A senior owner, and the best users given time to test.
4. Stock and master lists proven right before finance depends on them.
5. Each stage useful by itself, with a stop point and a way back.
6. Before an own ledger: balanced entries, month lock, reversal, an audit trail administrators cannot change, 2 people for each entry, access reviews, a tested restore.
7. Several month ends matched against today's system, with the auditor's agreement.
8. The FBR route settled for both companies before VAN issues invoices.

---

## 3. How finance, HR, stock and production are divided

**Answer:** several modules, 1 ledger. No product read treats it all as 1 module.

- Ledger, payables, receivables, bank, tax and budget sit close together (ERPNext: 1 module; Dynamics: several, 1 ledger for each company).
- **Payroll:** separate in Frappe HR. 1 total entry for each run. Oracle hides the person's name in the ledger by default.
- **Advance:** money the employee owes, taken back from salary. **Loan:** each salary slip takes the instalment.
- **Budget:** can be checked at request, order and invoice; warn or stop.
- **BOM:** versions are approved, then made active. By-products need a formula.
- **Purchase:** order, receipt and bill must agree within a tolerance.
- **1 person must not hold together:** add supplier with order, bill or payment; order with receipt, bill approval or payment; bill with payment.
- **Auditor role:** exists in ERPNext and Oracle, but Oracle's is not purely read-only. Test it, do not trust the name.
- **Also needed:** bank matching, fixed assets, withholding tax, dealings between the 2 companies, foreign currency, landed cost of imports.

Sources: https://docs.frappe.io/hr/payroll-entry · https://docs.frappe.io/hr/employee-advance · https://docs.frappe.io/hr/loan ·
https://learn.microsoft.com/en-us/dynamics365/finance/budgeting/budget-control-overview-configuration ·
https://learn.microsoft.com/en-us/dynamics365/finance/accounts-payable/accounts-payable-invoice-matching ·
https://learn.microsoft.com/en-us/dynamics365/supply-chain/production-control/bill-of-material-bom ·
https://learn.microsoft.com/en-us/dynamics365/supply-chain/cost-management/production-posting ·
https://learn.microsoft.com/en-us/dynamics365/finance/general-ledger/close-general-ledger-at-period-end ·
https://learn.microsoft.com/en-us/dynamics365/supply-chain/landed-cost/landed-cost-overview ·
https://docs.oracle.com/en/cloud/saas/human-resources/faipc/administering-global-payroll-costing.pdf

---

## 4. Pakistan: rules any invoicing system must respect

| Rule | Source |
|---|---|
| Sales tax registered persons connect through a licensed integrator. An invoice may be edited or cancelled within 72 hours; after that the Commissioner approves | FBR STGO 01 of 2026, 30 Mar 2026: https://download1.fbr.gov.pk/Docs/2026331133557466STGO01of2026.pdf |
| Own software is allowed, through a licensed integrator; PRAL does it free on request | https://fbr.gov.pk/faqs/173967/173969 |
| Every correction is recorded; daily, weekly and monthly closing; records kept 6 years; e-invoices for exempt goods too | SRO 69(I)/2025, pages 1 to 5 of 11 read: https://download1.fbr.gov.pk/SROs/2025129141598258SRO69%28I%292025.pdf |
| Tax date is delivery or payment, whichever is earlier | Sales Tax Act 1990 to 30 June 2026, section 2(44)(a) |
| Stock value: average or first in first out; standard cost only if close to actual; not last in first out | IAS 2 |

Not confirmed: any change after March 2026. The tax adviser must confirm before VAN builds invoicing.

---

## 5. How a manager gives access

**What leading systems do**
- **Limits:** Google limits a user administrator to 1 unit and protects administrator accounts. AWS sets a ceiling the delegate cannot change. Microsoft lets a lower role hand out only ready-made packages. Salesforce lists exactly which items a delegate may give.
- **Self-approval:** Microsoft and SailPoint block it.
- **Mostly**, line managers request, approve, review and remove; giving directly sits with named owners. VAN's "set list" is the package pattern.
- **Joining:** standard access by rule. **Moving:** rule-based access changes with the department; access given by hand outlives a move unless it has an end date or a review. **Leaving:** disable, remove, cancel requests, end sign-ins.
- **Reviews:** monthly to yearly are offered; no source gives 1 right interval. If nobody answers, SailPoint advises keeping the access and chasing the answer; a request nobody answers is refused (Microsoft).
- **Emergency:** 2 or more emergency accounts, an alert on every use, tested every 90 days (Microsoft).

**What the research says (ARBAC97).** Giving a role, removing a role, changing what a role holds and changing the role
structure are 4 separate powers. A delegate gives only roles in a set range, only to people who already meet a condition.

**2 traps (Salesforce):** delegation does not reduce rights a person holds another way; and with 2 teams, the list of one
team can leak to the other. So each list is tied to its own team.

**Shape suggested:** action, then duty, then role, then person, with a place. Opening an app is its own right. A right
given straight to a person is an exception with a reason, an approver and an end date.

**Order suggested for a company of this size**
1. First: 1 identity for each person; joining, moving and leaving; 1 check, refuse unless allowed, with tests; actions, duties and roles written down; a log; limits on managers; stronger sign-in for administrators and 2 emergency accounts; a removed right ends at once.
2. Before finance: rules on conflicting duties, a second yes, a review every 6 months, exceptions with dates, limits by field, named accounts for services.
3. Can wait: a rules engine for attributes, risk-based sign-in, managers editing roles.

**Sources**
- https://knowledge.workspace.google.com/admin/users/prebuilt-administrator-roles?hl=en
- https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/my-staff-configure
- https://learn.microsoft.com/en-us/entra/id-governance/entitlement-management-delegate
- https://learn.microsoft.com/en-us/entra/id-governance/entitlement-management-access-package-approval-policy
- https://learn.microsoft.com/en-us/entra/id-governance/entitlement-management-access-package-incompatible
- https://learn.microsoft.com/en-us/entra/id-governance/create-access-review
- https://learn.microsoft.com/en-us/entra/id-governance/lifecycle-workflow-tasks
- https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/security-emergency-access
- https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_boundaries.html
- https://documentation.sailpoint.com/saas/help/requests/config_ap_roles.html
- https://documentation.sailpoint.com/saas/help/certs/completing_campaigns.html
- https://documentation.sailpoint.com/saas/help/provisioning/lifecycle.html
- https://help.salesforce.com/s/articleView?id=platform.admin_delegate.htm&type=5
- https://profsandhu.com/confrnc/rbac/arbac97.pdf
- https://csrc.nist.gov/projects/role-based-access-control/faqs
- https://csf.tools/reference/nist-sp-800-53/r5/ac/ac-2/ (third-party copy of NIST 800-53; also ac-3, ac-5, ac-6, au, ia-9)
- https://pages.nist.gov/800-63-4/sp800-63b.html
- https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x17-V8-Authorization.md

---

## 6. Self-service portal and the link to HR

- **Staff see:** tasks and approvals, directory, leave, documents, own details (Microsoft, Frappe HR). **Managers also see** My team: leave, requests, probations. They *request* a new person, a move or a leaving; HR does it.
- **Manager:** Workday ties the manager role to the position, not the person. A unit with no manager uses the unit above.
- **Stand-in:** between 2 dates, for all work or 1 kind (Microsoft). Keep stand-ins in 1 place; SAP's do not carry across systems.
- **1 task list:** the platform holds app, title, owner, due date and link. The app that owns the task makes and records the decision.
- **Leaving:** Frappe blocks "Left" while staff still report to that person.

**Linking a separate HR**

| Option | Gives | Weakness |
|---|---|---|
| Shared sign-in only | 1 password | Joining, moving and leaving stay by hand |
| **Shared sign-in and a list of people (suggested)** | Accounts, managers and leavers follow HR | Needs clean HR data and a shared employee number |
| Full merge | 1 system | Largest rebuild and risk |

- HR would own person, employee number, position, department, manager and status. The platform would own login, roles, stand-ins, tasks and the log.
- Standards: OpenID Connect for sign-in (match on the fixed ID, never on email or phone); SCIM for field names. Django can accept it with django-allauth or mozilla-django-oidc. Libraries for the platform's own side were not researched.
- **Staff with no email or computer:** a QR badge plus PIN on a shared device for limited uses, or a kiosk. Microsoft now advises against text codes.

**What VAN's HRMS holds** (code read, copy of 11 Dec 2026; the live system was not read): own login, roles and database;
a staff portal with profile, attendance, leave, policies, tasks, notices, My team and leave approvals. Missing for the
link: a line manager stored as a named person (today it is a role name), a leaving date, a position list (today free
text), and line managers for labour workers, who sit in a separate table.

Sources: https://learn.microsoft.com/en-us/dynamics365/human-resources/hr-employee-manager-self-service-overview ·
https://learn.microsoft.com/en-us/dynamics365/human-resources/mss-overview · https://docs.frappe.io/hr/employee ·
https://docs.oracle.com/en/cloud/saas/human-resources/ochus/role-mappings.html ·
https://doc.workday.com/workday-education/en-us/course-manuals/security-for-administrators/role-based-security.html ·
https://openid.net/specs/openid-connect-core-1_0.html · https://datatracker.ietf.org/doc/html/rfc7643 ·
https://datatracker.ietf.org/doc/html/rfc7644 · https://docs.allauth.org/en/dev/socialaccount/providers/openid_connect.html ·
https://learn.microsoft.com/en-us/entra/identity/app-provisioning/what-is-hr-driven-provisioning ·
https://learn.microsoft.com/en-us/entra/identity/authentication/concept-authentication-qr-code ·
https://www.odoo.com/documentation/19.0/applications/hr/attendances/kiosks.html

---

## 7. Not read, so not known

- ISO 27001 and 27002 text, ISA-95 itself, INCITS 359, the 1999 ARBAC97 journal paper, Gartner on composable ERP.
- Most in-house ERP studies in full (abstracts only). Saviynt. Several SAP pages (blank, 403 or 404).
- Pakistan payroll and tax rules. HRMS live data.
- Licence prices of the products named; none is to be bought (ruling of 8 Dec 2026).
