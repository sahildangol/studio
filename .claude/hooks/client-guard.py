#!/usr/bin/env python3
"""Client isolation guard for studio chats.

When $STUDIO_CLIENT is set (every session `./studio <client>` starts), block any tool call that would
read, write, list or search another client's folder. Without it (Sahil in a terminal) allow all.
This guards against accidents and context leaks, not against a hostile user.
"""
import json, os, re, shlex, sys

# Studio root = two levels above this file (.claude/hooks/), so it works on any machine or user.
STUDIO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ME = os.environ.get("STUDIO_CLIENT", "").strip()


def deny(reason):
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "PreToolUse",
          "permissionDecision": "deny", "permissionDecisionReason": "client-guard: " + reason}}))
    sys.exit(0)


if not ME:
    sys.exit(0)

try:
    data = json.load(sys.stdin)
except Exception:
    deny("could not read the tool call; blocked to be safe.")
tool = data.get("tool_name", "")
ti = data.get("tool_input", {}) or {}
blob = json.dumps(ti, ensure_ascii=False).replace("\\/", "/")
blob = blob.replace("${STUDIO_CLIENT}", ME).replace("$STUDIO_CLIENT", ME)

own = f"clients/{ME}"
allowed_roots = [f"{STUDIO}/{own}", f"{STUDIO}/engine", f"{STUDIO}/.claude", f"{STUDIO}/schema",
                 f"{STUDIO}/pricing.json", f"{STUDIO}/docs"]

# 1. Any other client folder named anywhere in the call.
for name in set(re.findall(r"clients/([A-Za-z0-9._-]+)", blob)):
    if name not in (ME, "_template"):
        deny(f"this chat is bound to '{ME}'; '{name}' is another client's folder.")

# 2. The clients folder itself (listing, globbing, variables we can't resolve).
if re.search(r"clients/?(?=[\s\"'*?{\[$`]|$)", blob) or re.search(r"clients/\*", blob):
    deny(f"don't list or glob the clients folder; use {own}/ only.")

# 3. Escaping your own folder with '..'.
if re.search(rf"{re.escape(own)}/(?:[^\s\"']*/)?\.\.", blob):
    deny("no '..' out of your client folder.")
if tool == "Bash" and ".." in ti.get("command", "") and "clients" in ti.get("command", ""):
    deny("no '..' paths in commands that touch client folders.")


def covers_clients(path):
    p = os.path.normpath(os.path.join(STUDIO, path or "."))
    clients_dir = f"{STUDIO}/clients"
    return p == STUDIO or p == clients_dir or (STUDIO.startswith(p + os.sep) if p != "/" else True)


# 4. Search tools must be pointed inside an allowed folder.
if tool in ("Grep", "Glob"):
    path = ti.get("path") or ""
    if covers_clients(path):
        deny(f"give a path inside {own}/, engine/, schema/ or .claude/ (a search here would cover all clients).")

if tool == "Bash":
    cmd = ti.get("command", "").replace("${STUDIO_CLIENT}", ME).replace("$STUDIO_CLIENT", ME)
    recursive = re.search(r"\b(rg|ag|fd|tree|find|du)\b", cmd) or re.search(r"\bgrep\b[^|;&]*\s-[A-Za-z]*[rR]", cmd) \
        or re.search(r"\bls\b[^|;&]*\s-[A-Za-z]*R", cmd)
    if recursive and not any(r in cmd for r in (own, "engine", ".claude", "schema", "/tmp", "/private/tmp")):
        deny(f"recursive search needs an explicit path inside {own}/ or engine/.")

    # Engine commands must target this client.
    for other in re.findall(r"--client[=\s]+[\"']?([A-Za-z0-9._$-]+)", cmd):
        if other != ME:
            deny(f"engine --client must be '{ME}', not '{other}'.")

    # 5. Delegated workers only get this client's folder or the engine.
    if "delegate.sh" in cmd:
        try:
            toks = shlex.split(cmd.split("<<")[0])
            i = next(k for k, t in enumerate(toks) if t.endswith("delegate.sh"))
            workdir = os.path.normpath(os.path.join(STUDIO, os.path.expanduser(toks[i + 2])))
        except Exception:
            deny("couldn't read the delegate.sh workdir; pass it as a plain path.")
        if not any(workdir == r or workdir.startswith(r + os.sep) for r in allowed_roots[:2]):
            deny(f"delegate workdir must be inside {own}/ or engine/, not {workdir}.")

sys.exit(0)
