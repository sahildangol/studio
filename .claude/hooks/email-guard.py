#!/usr/bin/env python3
"""Accident guard: only dangolsahil100@gmail.com may be used without asking.

- Blocks any action containing the user's known other emails (stored as SHA-256 only).
- Asks the user about any other email that looks like theirs ("sahil"/"dangol").
- Asks the user before git commit/push or gh (GitHub runs as a different account).
"""
import hashlib, json, re, sys

ALLOWED = "dangolsahil100@gmail.com"
BLOCKED_SHA256 = {
    "7433a9be359d6d9d3fbceaabbf2039c89e3c3b2d2d72a5d3fb6d74e3bee3d2ee",
    "4e49f8246328a48950146448ab910138e83c7dbc935ecac128e3ca28d497c88c",
    "c16d9b64e353e32af2c443ef3dae94a1164c5900e95a6665aca5fb47b7470516",
}
EMAIL_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
GIT_RE = re.compile(r"(^|[;&|\s(])(git\s+(commit|push)\b|gh\s)")


def decide(kind, reason):
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "PreToolUse",
          "permissionDecision": kind, "permissionDecisionReason": reason}}))
    sys.exit(0)


data = json.load(sys.stdin)
tool_input = data.get("tool_input", {})
blob = json.dumps(tool_input, ensure_ascii=False)

suspects = []
for email in {m.lower() for m in EMAIL_RE.findall(blob)} - {ALLOWED}:
    if hashlib.sha256(email.encode()).hexdigest() in BLOCKED_SHA256:
        decide("deny", "Blocked: contains one of your non-business emails. Only "
               "dangolsahil100@gmail.com may be used.")
    if "sahil" in email or "dangol" in email:
        suspects.append(email)

if suspects:
    decide("ask", "Not dangolsahil100@gmail.com: " + ", ".join(sorted(suspects)) +
           ". Approve only if this is someone else (e.g. a prospect).")

if data.get("tool_name") == "Bash" and GIT_RE.search(tool_input.get("command", "")):
    decide("ask", "GitHub action: runs as your GitHub account, not dangolsahil100@gmail.com.")
