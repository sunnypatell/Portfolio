# Security Policy

This repository powers a personal portfolio site. There is no user data store
and no authentication, but the contact form sends mail through EmailJS from the
browser, so security reports are welcome.

## Reporting a vulnerability

Please do not open a public issue for security problems.

Use GitHub's [private vulnerability form](https://github.com/sunnypatell/Portfolio/security/advisories/new),
or email **sunnypatel124555@gmail.com**, with:

- a description of the issue and where it lives (URL, route, or file),
- steps to reproduce or a proof of concept,
- the impact you believe it has.

I aim to acknowledge reports within 72 hours and to fix confirmed issues as
quickly as the severity warrants. Good-faith research is appreciated. Please
avoid privacy violations, data destruction, or service degradation while
testing.

## Scope

In scope: this repository's code, the contact form, and the deployed site at
https://www.sunnypatel.net.

Out of scope: third-party services the site links to or embeds (GitHub, Vercel,
Firebase, EmailJS), which run their own disclosure programs.
