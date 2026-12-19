# CRN kata bata line? (How-to) · research

> **Current script:** see `input/script.md` (19 Dec refactor). Its fact check is the `## Fact check · 19 Dec refactor` table at the end of this file; the production notes below still apply where they don't conflict with it.


## Production fact check · 19 Dec 2026

[NIC ASIA Support](https://helpdesk.nicasiabank.com/support/solutions/articles/35000142580-how-do-i-receive-the-crn-number-for-share-transaction-) lists both registration routes. [Bank iServe overview](https://blog.nicasiabank.com/online-banking-services-with-iserve/) confirms online CRN services. Keep the example specific to that bank.

Use one bank as an example. Recheck its current online route before capture, and mask personal details.

## Prior research archive

The production check above and current script supersede any conflicting angles or dates below.

# CRN kata bata line? · research

## Relaunch fact check · 19 December 2026

| Claim | Finding | Source |
|---|---|---|
| Bank-issued CRN identifies C-ASBA registration | NIC ASIA describes online and branch registration. Digital availability and exact flow vary by bank. The CDSC manual shows selection of a bank before the CRN field. | [NIC ASIA Support](https://helpdesk.nicasiabank.com/support/solutions/articles/35000142580-how-do-i-receive-the-crn-number-for-share-transaction-), [CDSC MeroShare manual](https://cdsc.com.np/downloads_files/2018_09_11_07_37_28_meroshare_manual_2074_nepali_version.pdf) |
| Distinct from demat number | Official bank C-ASBA form has separate bank account, CRN and demat fields. | [C-ASBA form](https://cms.nicasiabank.com/framework/uploads/Forms%20and%20Downloads/Application%20Forms/C-ASBA-Application-Form.pdf) |


## Fact check · 19 Dec refactor (script v-latest)

| Line | Claim | Verdict | Source |
|---|---|---|---|
| 2–3 | CRN = bank-issued C-ASBA number linking the application to the bank account | ✓ | NIC Asia support; CDSC Meroshare manual |
| 4–5 | Online registration where offered (NIC Asia: online and branch); branch form otherwise | ✓ one bank shown as example only | NIC Asia support page |
| 6 | CRN must belong to the bank selected in My ASBA | ✓ manual: bank selected before the CRN field; the CRN is that bank's | CDSC manual |
| — | 'Mismatch → rejected' | not claimed | — |

## Sources for the edit (19 Dec)
- `input/sources/bank-crn-help.png`: one bank's CRN help page, https://helpdesk.nicasiabank.com/support/solutions/articles/35000142580-how-do-i-receive-the-crn-number-for-share-transaction- (captured 19 Dec). On screen, label it "euta bank ko udaharan" with `ScreenshotZoom`.

## Fact check · v4 funnel (19 Dec)

| Line | Claim | Verdict | Source |
|---|---|---|---|
| 1–3 | The bank issues the CRN; it links the IPO form to the bank account; the bank uses it to block the amount | ✓ unchanged from v3 | CDSC Meroshare manual; C-ASBA procedure |
| 4–5 | The CRN is not found in Meroshare; the bank chosen in My ASBA must be the bank that issued the CRN | ✓ unchanged (v3 lines 1, 6) | v3 check |
| 6 | Many banks allow C-ASBA registration via app/website; otherwise the branch C-ASBA form | ✓ unchanged; example page saved in input/sources/bank-crn-help.png | NIC Asia help page (captured 19 Dec) |

## Fact check · re-sequence (19 Dec)

| Line | Claim | Verdict | Source |
|---|---|---|---|
| 2–6 | All claims unchanged from v4; line 6 (type the CRN in the My ASBA form with the same bank) is the same rule as line 4 | ✓ | v4 fact check above; CDSC Meroshare manual |
