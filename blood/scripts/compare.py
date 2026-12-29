#!/usr/bin/env python3
"""Compares two builds of kajji from the outside: startup, key latency, CPU, memory and output.

  python3 blood/scripts/compare.py --out results.json --runs 7 \\
      --app blood=blood/kajji --app ts=PATH_TO_COMPILED_KAJJI --repo NAME=PATH [--repo ...]

Each run is a new process in a 120x36 pseudo-terminal that answers terminal queries, with its own
home directory: no user config, no update check, no what's-new screen. The apps take turns, so
that a busy moment hits both. The process never gets a hint about being measured.

Only reads the repositories, but the apps snapshot the working copy like jj does: use copies.
The revisions it visits must not be empty, since the empty-revision animation never stops
drawing: leave merges out of the log with --revset "ancestors(@) ~ merges()".

  first_frame    launch to the first panel title on screen
  log            launch to the first revision
  detail         launch to the detail panel of the selected revision
  key_first      one `j` in the log: key to the first output
  key_settled    one `j` in the log: key to the last output (the new diff is drawn)
  scroll_first   one `j` in the diff: key to the first output
  burst_*        200 `j` in the log, 16 ms apart: time to the last output after the last key,
                 CPU of the app, CPU of the jj processes it ran, bytes written to the terminal
  idle_*         five quiet seconds after startup: CPU, wakeups
  mem_*          physical footprint, as Activity Monitor shows it: after startup, at the end, peak
"""
import argparse, ctypes, fcntl, json, os, pty, re, select, shutil, signal, statistics, struct
import tempfile, termios, time

COLS, ROWS = 120, 36
lib = ctypes.CDLL("/usr/lib/libproc.dylib")
libc = ctypes.CDLL("/usr/lib/libSystem.dylib")
FIELDS = """user system pkg_idle_wkups interrupt_wkups pageins wired resident footprint start exit
child_user child_system child_pkg child_int child_pageins child_elapsed read written
q0 q1 q2 q3 q4 q5 q6 billed_sys serviced_sys logical_writes max_footprint instructions cycles
billed_energy serviced_energy interval_max runnable""".split()


class Timebase(ctypes.Structure):
    _fields_ = [("n", ctypes.c_uint32), ("d", ctypes.c_uint32)]


tb = Timebase()
libc.mach_timebase_info(ctypes.byref(tb))


def usage(pid):
    buf = (ctypes.c_uint8 * 1024)()
    if lib.proc_pid_rusage(pid, 4, ctypes.byref(buf)) != 0:
        raise RuntimeError("proc_pid_rusage failed: the app is gone")
    u = dict(zip(FIELDS, struct.unpack_from("<%dQ" % len(FIELDS), bytes(buf), 16)))
    for k in ("user", "system", "child_user", "child_system"):
        u[k] = u[k] * tb.n / tb.d / 1e6  # ms
    return u


ANSI = re.compile(rb"\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b[P_][^\x1b]*\x1b\\|\x1b\[[0-?]*[ -/]*[@-~]|\x1b[ -/]*[0-~]")


class App:
    def __init__(self, binary, repo, home):
        env = {k: v for k, v in os.environ.items() if k in ("PATH", "TMPDIR", "LANG", "USER", "SHELL")}
        env.update(HOME=home, XDG_CONFIG_HOME=home + "/.config", XDG_STATE_HOME=home + "/.local/state",
                   JJ_CONFIG=home + "/jj.toml", TERM="xterm-256color", COLORTERM="truecolor", LANG="en_US.UTF-8")
        self.raw, self.text, self.bytes, self.tail = b"", b"", 0, b""
        self.start = time.perf_counter()
        self.pid, self.fd = pty.fork()
        if self.pid == 0:
            fcntl.ioctl(0, termios.TIOCSWINSZ, struct.pack("HHHH", ROWS, COLS, 0, 0))
            os.chdir(repo)
            os.execve(binary, [binary], env)
        fcntl.ioctl(self.fd, termios.TIOCSWINSZ, struct.pack("HHHH", ROWS, COLS, 0, 0))

    def pump(self, timeout):
        """Reads once; returns the time of the output, or None."""
        if not select.select([self.fd], [], [], max(0, timeout))[0]:
            return None
        chunk = os.read(self.fd, 1 << 20)
        at = time.perf_counter()
        if not chunk:
            raise RuntimeError("the app quit")
        self.bytes += len(chunk)
        self.raw += chunk
        self.answer(self.tail + chunk, len(self.tail))
        self.tail = chunk[-16:]
        return at

    def answer(self, data, old):
        def each(pattern, reply):
            for m in re.finditer(pattern, data):
                if m.end() > old:
                    os.write(self.fd, reply(m) if callable(reply) else reply)
        each(rb"\x1b\[0?c", b"\x1b[?62;22c")
        each(rb"\x1b\[>0?c", b"\x1b[>1;10;0c")
        each(rb"\x1b\[>0?q", b"\x1bP>|bench 1.0\x1b\\")
        each(rb"\x1b\[6n", b"\x1b[1;1R")
        each(rb"\x1b\[5n", b"\x1b[0n")
        each(rb"\x1b\[\?u", b"\x1b[?0u")
        each(rb"\x1b\[\?(\d+)\$p", lambda m: b"\x1b[?" + m.group(1) + b";2$y")
        each(rb"\x1b\]1([01]);\?", lambda m: b"\x1b]1" + m.group(1) + b";rgb:" + (b"e0e0/e0e0/e0e0" if m.group(1) == b"0" else b"1e1e/1e1e/1e1e") + b"\x1b\\")

    def wait_text(self, pattern, limit=30):
        end = time.perf_counter() + limit
        while time.perf_counter() < end:
            at = self.pump(0.5)
            if at and re.search(pattern, ANSI.sub(b"", self.raw)):
                return (at - self.start) * 1000
        raise RuntimeError("never saw %r" % pattern)

    def quiet(self, for_s, limit=30):
        """Reads until nothing comes for `for_s`; returns the time of the last output."""
        last, end = None, time.perf_counter() + limit
        while time.perf_counter() < end:
            at = self.pump(for_s)
            if at is None:
                return last
            last = at
        raise RuntimeError("the screen never settles")

    def key(self, data, quiet_s):
        self.raw = b""
        sent = time.perf_counter()
        os.write(self.fd, data)
        first = self.pump(3)
        if first is None:
            return None
        last = self.quiet(quiet_s) or first
        return (first - sent) * 1000, (last - sent) * 1000

    def close(self):
        os.write(self.fd, b"q")
        end = time.perf_counter() + 3
        while time.perf_counter() < end:
            try:
                self.pump(0.05)
            except (RuntimeError, OSError):
                break
        else:
            os.kill(self.pid, signal.SIGKILL)
        os.waitpid(self.pid, 0)
        os.close(self.fd)


def once(binary, repo, keys, burst, revset):
    home = tempfile.mkdtemp(prefix="kajji-bench-")
    try:
        os.makedirs(home + "/.config/kajji")
        with open(home + "/.config/kajji/config.json", "w") as f:
            json.dump({"autoUpdatesDisabled": True, "whatsNewDisabled": True, "diff": {"layout": "unified", "engine": "textual"}}, f)
        with open(home + "/jj.toml", "w") as f:
            f.write('[user]\nname = "Bench"\nemail = "bench@example.com"\n[revsets]\nlog = "%s"\n' % revset)
        app = App(binary, repo, home)
        try:
            r = {}
            r["first_frame"] = app.wait_text(rb"Revisions")
            r["log"] = app.wait_text(rb"[a-z]@[a-z]+\.[a-z]+ *\d{4}-")  # An author and a date: past the cells "Loading…" used.
            r["detail"] = app.wait_text(rb"Author:")
            app.quiet(1.0)
            a, wall = usage(app.pid), time.perf_counter()
            while time.perf_counter() < wall + 5:
                app.pump(wall + 5 - time.perf_counter())
            b = usage(app.pid)
            r["startup_cpu"] = a["user"] + a["system"]
            r["idle_cpu_pct"] = (b["user"] + b["system"] - a["user"] - a["system"]) / 50
            r["idle_wakeups_s"] = (b["interrupt_wkups"] + b["pkg_idle_wkups"] - a["interrupt_wkups"] - a["pkg_idle_wkups"]) / 5
            r["mem_idle"] = b["footprint"] / 1048576
            got = [k for k in (app.key(b"j", 0.35) for _ in range(keys)) if k]
            r["key_first"], r["key_settled"] = [k[0] for k in got], [k[1] for k in got]
            app.key(b"g", 0.5)
            app.key(b"3", 0.5)
            got = [k for k in (app.key(b"j", 0.08) for _ in range(keys)) if k]
            r["scroll_first"] = [k[0] for k in got]
            app.key(b"1", 0.8)
            a, sent0 = usage(app.pid), app.bytes
            t0 = time.perf_counter()
            for i in range(burst):
                while (left := t0 + i * 0.016 - time.perf_counter()) > 0:
                    app.pump(left)
                os.write(app.fd, b"j")
            end = time.perf_counter()
            last = app.quiet(0.8) or end
            b = usage(app.pid)
            r["burst_settle"] = max(0, (last - end) * 1000)
            r["burst_cpu"] = b["user"] + b["system"] - a["user"] - a["system"]
            r["burst_child_cpu"] = b["child_user"] + b["child_system"] - a["child_user"] - a["child_system"]
            r["burst_kb"] = (app.bytes - sent0) / 1024
            r["mem_end"], r["mem_peak"] = b["footprint"] / 1048576, b["max_footprint"] / 1048576
            return r
        finally:
            app.close()
    finally:
        shutil.rmtree(home, ignore_errors=True)


def wait_for_quiet(limit):
    """Holds the next round until the machine has little else to do."""
    while limit and os.getloadavg()[0] > limit:
        time.sleep(10)


def pct(values, p):
    v = sorted(values)
    return v[min(len(v) - 1, int(len(v) * p))]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--app", action="append", required=True)
    ap.add_argument("--repo", action="append", required=True)
    ap.add_argument("--runs", type=int, default=7)
    ap.add_argument("--keys", type=int, default=30)
    ap.add_argument("--burst", type=int, default=200)
    ap.add_argument("--revset", default="ancestors(@)", help="what the log shows")
    ap.add_argument("--max-load", type=float, default=0, help="wait before each launch until the load average is below this")
    ap.add_argument("--out")
    o = ap.parse_args()
    split = lambda xs: [(x.split("=", 1)[0], os.path.realpath(x.split("=", 1)[1])) for x in xs]
    apps, out = split(o.app), {}
    for name, repo in split(o.repo):
        got = {a: [] for a, _ in apps}
        for i in range(o.runs + 1):  # The first round warms the file cache and is not counted.
            for a, binary in (apps if i % 2 else apps[::-1]):
                wait_for_quiet(o.max_load)
                r = once(binary, repo, o.keys if i else 3, o.burst if i else 10, o.revset)
                if i:
                    got[a].append(r)
        out[name] = {}
        for a, runs in got.items():
            s = {}
            for k in runs[0]:
                if isinstance(runs[0][k], list):
                    every = [x for r in runs for x in r[k]]
                    s[k] = {"p50": pct(every, 0.5), "p95": pct(every, 0.95), "max": max(every), "n": len(every)}
                else:
                    v = [r[k] for r in runs]
                    s[k] = {"median": statistics.median(v), "min": min(v), "max": max(v)}
            out[name][a] = s
        print("\n%s\n%-18s" % (name, "") + "".join("%26s" % a for a, _ in apps))
        for k in out[name][apps[0][0]]:
            row = "%-18s" % k
            for a, _ in apps:
                m = out[name][a][k]
                row += "%26s" % ("p50 %.1f  p95 %.1f" % (m["p50"], m["p95"]) if "p50" in m else "%.1f (%.1f-%.1f)" % (m["median"], m["min"], m["max"]))
            print(row, flush=True)
        if o.out:
            with open(o.out, "w") as f:
                json.dump({"runs": o.runs, "keys": o.keys, "burst": o.burst, "size": [COLS, ROWS], "results": out}, f, indent=1)


main()
